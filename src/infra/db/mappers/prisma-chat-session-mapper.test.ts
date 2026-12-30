import { describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ChatSession } from "#src/domain/ai-assistant/enterprise/entities/chat-session.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaChatSessionMapper } from "./prisma-chat-session-mapper.ts";

describe("PrismaChatSessionMapper encryption", () => {
  const cipher = new AesGcmSecretCipher(
    "test-encryption-key-with-at-least-32-characters",
  );

  it("should encrypt session title on toPrisma and decrypt on toDomain", () => {
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-1"),
      title: "Montagem PC Gamer RTX 4060",
    });

    const prismaData = PrismaChatSessionMapper.toPrisma(session, cipher);

    expect(prismaData.title).not.toBeNull();
    expect(prismaData.title).not.toContain("Montagem");
    expect(prismaData.title).not.toContain("RTX");
    expect(prismaData.title!.split(":")).toHaveLength(3);

    const restored = PrismaChatSessionMapper.toDomain(prismaData, cipher);
    expect(restored.title).toBe("Montagem PC Gamer RTX 4060");
  });

  it("should preserve null title without attempting encryption", () => {
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-1"),
      title: null,
    });

    const prismaData = PrismaChatSessionMapper.toPrisma(session, cipher);
    expect(prismaData.title).toBeNull();

    const restored = PrismaChatSessionMapper.toDomain(prismaData, cipher);
    expect(restored.title).toBeNull();
  });
});
