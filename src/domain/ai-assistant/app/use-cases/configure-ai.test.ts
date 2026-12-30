import { beforeEach, describe, expect, it } from "vitest";
import { RequiredUpdateFieldError } from "#src/core/errors/required-update-field-error.ts";
import { FakeSecretCipher } from "#test/repo/fake-secret-cipher.ts";
import { InMemoryAiConfigRepository } from "#test/repo/in-memory-ai-config-repository.ts";
import { ConfigureAiUseCase } from "./configure-ai.ts";

let aiConfigRepository: InMemoryAiConfigRepository;
let secretCipher: FakeSecretCipher;
let sut: ConfigureAiUseCase;

describe("ConfigureAiUseCase", () => {
  beforeEach(() => {
    aiConfigRepository = new InMemoryAiConfigRepository();
    secretCipher = new FakeSecretCipher();
    sut = new ConfigureAiUseCase(aiConfigRepository, secretCipher);
  });

  it("should encrypt the API key and save initial AI config with DeepSeek defaults", async () => {
    const result = await sut.execute({
      adminUserId: "admin-1",
      apiKey: "sk-deepseek-secret-9876",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      const { config, maskedApiKey } = result.value;
      expect(config.provider).toBe("deepseek");
      expect(config.baseUrl).toBe("https://api.deepseek.com");
      expect(config.model).toBe("deepseek-chat");
      expect(config.isActive).toBe(true);
      expect(config.encryptedApiKey).not.toBe("sk-deepseek-secret-9876");
      expect(secretCipher.decrypt(config.encryptedApiKey)).toBe(
        "sk-deepseek-secret-9876",
      );
      expect(maskedApiKey).toBe("sk-****9876");
    }
  });

  it("should fail when creating initial config without an API key", async () => {
    const result = await sut.execute({
      adminUserId: "admin-1",
      model: "deepseek-reasoner",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(RequiredUpdateFieldError);
    }
  });

  it("should keep the previously encrypted API key on partial updates without apiKey", async () => {
    await sut.execute({
      adminUserId: "admin-1",
      apiKey: "sk-original-1234",
      model: "deepseek-chat",
    });

    const originalEncrypted = aiConfigRepository.items[0].encryptedApiKey;

    const result = await sut.execute({
      adminUserId: "admin-2",
      model: "deepseek-reasoner",
      systemPrompt: "Seja ainda mais técnico nas respostas.",
      isActive: true,
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.config.model).toBe("deepseek-reasoner");
      expect(result.value.config.systemPrompt).toBe(
        "Seja ainda mais técnico nas respostas.",
      );
      expect(result.value.config.encryptedApiKey).toBe(originalEncrypted);
      expect(result.value.maskedApiKey).toBe("sk-****1234");
      expect(aiConfigRepository.items).toHaveLength(1);
    }
  });
});
