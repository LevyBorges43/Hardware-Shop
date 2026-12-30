import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";
import type { ChatSessionRepository } from "#src/domain/ai-assistant/app/repo/chat-session-repository.ts";
import type { ChatSession } from "#src/domain/ai-assistant/enterprise/entities/chat-session.ts";
import { db } from "../libs/prisma.ts";
import { PrismaChatSessionMapper } from "../mappers/prisma-chat-session-mapper.ts";

export class PrismaChatSessionRepository implements ChatSessionRepository {
  private secretCipher: SecretCipher;

  constructor(secretCipher: SecretCipher) {
    this.secretCipher = secretCipher;
  }

  async create(session: ChatSession): Promise<ChatSession> {
    const data = PrismaChatSessionMapper.toPrisma(session, this.secretCipher);
    const created = await db.chatSession.create({ data });
    return PrismaChatSessionMapper.toDomain(created, this.secretCipher);
  }

  async findById(id: string): Promise<ChatSession | null> {
    const session = await db.chatSession.findUnique({
      where: { id },
    });

    if (!session) {
      return null;
    }

    return PrismaChatSessionMapper.toDomain(session, this.secretCipher);
  }

  async findManyByUserId(userId: string): Promise<ChatSession[]> {
    const sessions = await db.chatSession.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });

    return sessions.map((session) =>
      PrismaChatSessionMapper.toDomain(session, this.secretCipher),
    );
  }

  async save(session: ChatSession): Promise<void> {
    const data = PrismaChatSessionMapper.toPrisma(session, this.secretCipher);
    await db.chatSession.update({
      where: { id: data.id },
      data: {
        title: data.title,
        updatedAt: data.updatedAt,
      },
    });
  }
}
