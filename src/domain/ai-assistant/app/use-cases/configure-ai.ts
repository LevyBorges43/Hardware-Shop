import { type Either, left, right } from "#src/core/either.ts";
import { RequiredUpdateFieldError } from "#src/core/errors/required-update-field-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { AiConfig } from "../../enterprise/entities/ai-config.ts";
import type { SecretCipher } from "../gateways/secret-cipher.ts";
import type { AiConfigRepository } from "../repo/ai-config-repository.ts";

export function maskApiKey(apiKey: string): string {
  const trimmed = apiKey.trim();
  if (trimmed.length <= 4) {
    return "****";
  }

  const lastFour = trimmed.slice(-4);
  const prefixMatch = trimmed.match(/^([a-zA-Z]{2,4}-)/);
  const prefix = prefixMatch ? prefixMatch[1] : "";

  return `${prefix}****${lastFour}`;
}

export interface ConfigureAiUseCaseRequest {
  adminUserId: string;
  provider?: string;
  baseUrl?: string;
  model?: string;
  apiKey?: string;
  systemPrompt?: string | null;
  isActive?: boolean;
}

export type ConfigureAiUseCaseResponse = Either<
  RequiredUpdateFieldError,
  {
    config: AiConfig;
    maskedApiKey: string;
  }
>;

export class ConfigureAiUseCase {
  private aiConfigRepository: AiConfigRepository;
  private secretCipher: SecretCipher;

  constructor(
    aiConfigRepository: AiConfigRepository,
    secretCipher: SecretCipher,
  ) {
    this.aiConfigRepository = aiConfigRepository;
    this.secretCipher = secretCipher;
  }

  async execute({
    adminUserId,
    provider,
    baseUrl,
    model,
    apiKey,
    systemPrompt,
    isActive,
  }: ConfigureAiUseCaseRequest): Promise<ConfigureAiUseCaseResponse> {
    const existing = await this.aiConfigRepository.findCurrent();
    const cleanedApiKey = apiKey?.trim();

    if (!existing && !cleanedApiKey) {
      return left(
        new RequiredUpdateFieldError(
          "API key is required when configuring AI for the first time.",
        ),
      );
    }

    const adminId = new UniqueEntityId(adminUserId);

    if (existing) {
      const encryptedApiKey = cleanedApiKey
        ? this.secretCipher.encrypt(cleanedApiKey)
        : existing.encryptedApiKey;

      existing.update({
        provider: provider?.trim() || undefined,
        baseUrl: baseUrl?.trim() || undefined,
        model: model?.trim() || undefined,
        encryptedApiKey,
        systemPrompt,
        isActive,
        updatedById: adminId,
      });

      await this.aiConfigRepository.save(existing);

      const plainKey =
        cleanedApiKey ?? this.secretCipher.decrypt(existing.encryptedApiKey);

      return right({
        config: existing,
        maskedApiKey: maskApiKey(plainKey),
      });
    }

    const encryptedApiKey = this.secretCipher.encrypt(cleanedApiKey!);
    const config = AiConfig.create({
      provider: provider?.trim() || "deepseek",
      baseUrl: baseUrl?.trim() || "https://api.deepseek.com",
      model: model?.trim() || "deepseek-chat",
      encryptedApiKey,
      systemPrompt: systemPrompt ?? null,
      isActive: isActive ?? true,
      updatedById: adminId,
    });

    await this.aiConfigRepository.save(config);

    return right({
      config,
      maskedApiKey: maskApiKey(cleanedApiKey!),
    });
  }
}
