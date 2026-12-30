import type { ChatMessage } from "../../enterprise/entities/chat-message.ts";

export interface ChatMessageRepository {
  create(message: ChatMessage): Promise<ChatMessage>;
  findRecentBySessionId(
    sessionId: string,
    limit: number,
  ): Promise<ChatMessage[]>;
}
