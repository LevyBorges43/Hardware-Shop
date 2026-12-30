import { type Either, left, right } from "#src/core/either.ts";
import { AiNotConfiguredError } from "#src/core/errors/ai-not-configured-error.ts";
import { AiProviderError } from "#src/core/errors/ai-provider-error.ts";
import type { AiConfig } from "../../enterprise/entities/ai-config.ts";
import type { SecretCipher } from "../gateways/secret-cipher.ts";
import type { AiConfigRepository } from "../repo/ai-config-repository.ts";

export interface ResolvedAiConfig {
  config: AiConfig;
  apiKey: string;
}

export type ResolveAiConfigResult = Either<
  AiNotConfiguredError | AiProviderError,
  ResolvedAiConfig
>;

export class AiConfigResolver {
  private aiConfigRepository: AiConfigRepository;
  private secretCipher: SecretCipher;

  constructor(
    aiConfigRepository: AiConfigRepository,
    secretCipher: SecretCipher,
  ) {
    this.aiConfigRepository = aiConfigRepository;
    this.secretCipher = secretCipher;
  }

  async resolveActive(): Promise<ResolveAiConfigResult> {
    const config = await this.aiConfigRepository.findActive();

    if (!config) {
      return left(new AiNotConfiguredError());
    }

    try {
      const apiKey = this.secretCipher.decrypt(config.encryptedApiKey);
      return right({ config, apiKey });
    } catch {
      return left(
        new AiProviderError("Failed to decrypt the configured AI API key."),
      );
    }
  }
}
