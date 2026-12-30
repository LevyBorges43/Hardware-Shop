import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";
import { ChatSession } from "#src/domain/ai-assistant/enterprise/entities/chat-session.ts";

export interface PrismaChatSessionRecord {
  id: string;
  userId: string;
  title: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class PrismaChatSessionMapper {
  static toPrisma(session: ChatSession, cipher: SecretCipher) {
    return {
      id: session.id.toString(),
      userId: session.userId.toString(),
      title: session.title !== null ? cipher.encrypt(session.title) : null,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }

  static toDomain(
    raw: PrismaChatSessionRecord,
    cipher: SecretCipher,
  ): ChatSession {
    return ChatSession.create(
      {
        userId: new UniqueEntityId(raw.userId),
        title: raw.title !== null ? cipher.decrypt(raw.title) : null,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }
}
