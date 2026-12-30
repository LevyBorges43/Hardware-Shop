import type { ChatSession } from "../../enterprise/entities/chat-session.ts";

export interface ChatSessionRepository {
  create(session: ChatSession): Promise<ChatSession>;
  findById(id: string): Promise<ChatSession | null>;
  findManyByUserId(userId: string): Promise<ChatSession[]>;
  save(session: ChatSession): Promise<void>;
}
