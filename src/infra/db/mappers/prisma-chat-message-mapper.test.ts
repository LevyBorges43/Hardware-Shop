import { describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ChatMessage } from "#src/domain/ai-assistant/enterprise/entities/chat-message.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaChatMessageMapper } from "./prisma-chat-message-mapper.ts";

describe("PrismaChatMessageMapper encryption", () => {
  const cipher = new AesGcmSecretCipher(
    "test-encryption-key-with-at-least-32-characters",
  );

  it("should encrypt chat message content on toPrisma and decrypt on toDomain", () => {
    const message = ChatMessage.create({
      sessionId: new UniqueEntityId("session-1"),
      role: "USER",
      content: "Quero montar um PC gamer até R$ 4.000 com uma RTX",
    });

    const prismaData1 = PrismaChatMessageMapper.toPrisma(message, cipher);
    const prismaData2 = PrismaChatMessageMapper.toPrisma(message, cipher);

    expect(prismaData1.content).not.toContain("PC gamer");
    expect(prismaData1.content).not.toBe(prismaData2.content); // IV aleatório
    expect(prismaData1.content.split(":")).toHaveLength(3);

    const restored = PrismaChatMessageMapper.toDomain(prismaData1, cipher);
    expect(restored.content).toBe(
      "Quero montar um PC gamer até R$ 4.000 com uma RTX",
    );
    expect(restored.role).toBe("USER");
  });
});
