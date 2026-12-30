import { beforeEach, describe, expect, it } from "vitest";
import { AiNotConfiguredError } from "#src/core/errors/ai-not-configured-error.ts";
import { AiProviderError } from "#src/core/errors/ai-provider-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { FakeSecretCipher } from "#test/repo/fake-secret-cipher.ts";
import { InMemoryAiConfigRepository } from "#test/repo/in-memory-ai-config-repository.ts";
import { AiConfig } from "../../enterprise/entities/ai-config.ts";
import { AiConfigResolver } from "./ai-config-resolver.ts";

let aiConfigRepository: InMemoryAiConfigRepository;
let secretCipher: FakeSecretCipher;
let sut: AiConfigResolver;

describe("AiConfigResolver", () => {
  beforeEach(() => {
    aiConfigRepository = new InMemoryAiConfigRepository();
    secretCipher = new FakeSecretCipher();
    sut = new AiConfigResolver(aiConfigRepository, secretCipher);
  });

  it("should resolve active AI config and decrypt API key", async () => {
    await aiConfigRepository.save(
      AiConfig.create({
        provider: "deepseek",
        baseUrl: "https://api.deepseek.com",
        model: "deepseek-chat",
        encryptedApiKey: secretCipher.encrypt("sk-secret-key"),
        isActive: true,
        updatedById: new UniqueEntityId("admin-1"),
      }),
    );

    const result = await sut.resolveActive();

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.apiKey).toBe("sk-secret-key");
      expect(result.value.config.model).toBe("deepseek-chat");
    }
  });

  it("should return AiNotConfiguredError when no active config exists", async () => {
    const result = await sut.resolveActive();

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AiNotConfiguredError);
    }
  });

  it("should return AiProviderError when API key decryption fails", async () => {
    const failingCipher = {
      encrypt: (value: string) => value,
      decrypt: () => {
        throw new Error("corrupted key");
      },
    };
    sut = new AiConfigResolver(aiConfigRepository, failingCipher);

    await aiConfigRepository.save(
      AiConfig.create({
        provider: "deepseek",
        baseUrl: "https://api.deepseek.com",
        model: "deepseek-chat",
        encryptedApiKey: "invalid-ciphertext",
        isActive: true,
        updatedById: new UniqueEntityId("admin-1"),
      }),
    );

    const result = await sut.resolveActive();

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AiProviderError);
    }
  });
});
