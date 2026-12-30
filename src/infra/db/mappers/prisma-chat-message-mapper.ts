import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";
import {
  ChatMessage,
  type ChatMessageRole,
} from "#src/domain/ai-assistant/enterprise/entities/chat-message.ts";

export interface PrismaChatMessageRecord {
  id: string;
  sessionId: string;
  role: ChatMessageRole;
  content: string;
  createdAt: Date;
}

export class PrismaChatMessageMapper {
  static toPrisma(message: ChatMessage, cipher: SecretCipher) {
    return {
      id: message.id.toString(),
      sessionId: message.sessionId.toString(),
      role: message.role,
      content: cipher.encrypt(message.content),
      createdAt: message.createdAt,
    };
  }

  static toDomain(
    raw: PrismaChatMessageRecord,
    cipher: SecretCipher,
  ): ChatMessage {
    return ChatMessage.create(
      {
        sessionId: new UniqueEntityId(raw.sessionId),
        role: raw.role,
        content: cipher.decrypt(raw.content),
        createdAt: raw.createdAt,
      },
      new UniqueEntityId(raw.id),
    );
  }
}
