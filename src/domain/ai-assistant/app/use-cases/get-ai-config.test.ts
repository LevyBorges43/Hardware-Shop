import { beforeEach, describe, expect, it } from "vitest";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { FakeSecretCipher } from "#test/repo/fake-secret-cipher.ts";
import { InMemoryAiConfigRepository } from "#test/repo/in-memory-ai-config-repository.ts";
import { AiConfig } from "../../enterprise/entities/ai-config.ts";
import { GetAiConfigUseCase } from "./get-ai-config.ts";

let aiConfigRepository: InMemoryAiConfigRepository;
let secretCipher: FakeSecretCipher;
let sut: GetAiConfigUseCase;

describe("GetAiConfigUseCase", () => {
  beforeEach(() => {
    aiConfigRepository = new InMemoryAiConfigRepository();
    secretCipher = new FakeSecretCipher();
    sut = new GetAiConfigUseCase(aiConfigRepository, secretCipher);
  });

  it("should return current AI config with a masked API key", async () => {
    const config = AiConfig.create({
      provider: "deepseek",
      baseUrl: "https://api.deepseek.com",
      model: "deepseek-chat",
      encryptedApiKey: secretCipher.encrypt("sk-live-secret-5566"),
      updatedById: new UniqueEntityId("admin-1"),
    });
    await aiConfigRepository.save(config);

    const result = await sut.execute();

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.config.model).toBe("deepseek-chat");
      expect(result.value.maskedApiKey).toBe("sk-****5566");
      expect(result.value.maskedApiKey).not.toContain("live-secret");
    }
  });

  it("should return ResourceNotFoundError when AI has not been configured yet", async () => {
    const result = await sut.execute();

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(ResourceNotFoundError);
    }
  });
});
