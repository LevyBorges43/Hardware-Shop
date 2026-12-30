import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";
import type { ChatMessageRepository } from "#src/domain/ai-assistant/app/repo/chat-message-repository.ts";
import type { ChatMessage } from "#src/domain/ai-assistant/enterprise/entities/chat-message.ts";
import { db } from "../libs/prisma.ts";
import { PrismaChatMessageMapper } from "../mappers/prisma-chat-message-mapper.ts";

export class PrismaChatMessageRepository implements ChatMessageRepository {
  private secretCipher: SecretCipher;

  constructor(secretCipher: SecretCipher) {
    this.secretCipher = secretCipher;
  }

  async create(message: ChatMessage): Promise<ChatMessage> {
    const data = PrismaChatMessageMapper.toPrisma(message, this.secretCipher);
    const created = await db.chatMessage.create({ data });
    return PrismaChatMessageMapper.toDomain(created, this.secretCipher);
  }

  async findRecentBySessionId(
    sessionId: string,
    limit: number,
  ): Promise<ChatMessage[]> {
    const records = await db.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return records
      .reverse()
      .map((record) =>
        PrismaChatMessageMapper.toDomain(record, this.secretCipher),
      );
  }
}
