import { type Either, left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { AiConfig } from "../../enterprise/entities/ai-config.ts";
import type { SecretCipher } from "../gateways/secret-cipher.ts";
import type { AiConfigRepository } from "../repo/ai-config-repository.ts";
import { maskApiKey } from "./configure-ai.ts";

export type GetAiConfigUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    config: AiConfig;
    maskedApiKey: string;
  }
>;

export class GetAiConfigUseCase {
  private aiConfigRepository: AiConfigRepository;
  private secretCipher: SecretCipher;

  constructor(
    aiConfigRepository: AiConfigRepository,
    secretCipher: SecretCipher,
  ) {
    this.aiConfigRepository = aiConfigRepository;
    this.secretCipher = secretCipher;
  }

  async execute(): Promise<GetAiConfigUseCaseResponse> {
    const config = await this.aiConfigRepository.findCurrent();

    if (!config) {
      return left(new ResourceNotFoundError());
    }

    const plainApiKey = this.secretCipher.decrypt(config.encryptedApiKey);

    return right({
      config,
      maskedApiKey: maskApiKey(plainApiKey),
    });
  }
}
