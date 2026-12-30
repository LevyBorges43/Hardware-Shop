import type { ChatSessionRepository } from "#src/domain/ai-assistant/app/repo/chat-session-repository.ts";
import type { ChatSession } from "#src/domain/ai-assistant/enterprise/entities/chat-session.ts";

export class InMemoryChatSessionRepository implements ChatSessionRepository {
  public items: ChatSession[] = [];

  async create(session: ChatSession): Promise<ChatSession> {
    this.items.push(session);
    return session;
  }

  async findById(id: string): Promise<ChatSession | null> {
    return this.items.find((item) => item.id.toString() === id) ?? null;
  }

  async findManyByUserId(userId: string): Promise<ChatSession[]> {
    return this.items
      .filter((item) => item.userId.toString() === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async save(session: ChatSession): Promise<void> {
    const index = this.items.findIndex(
      (item) => item.id.toString() === session.id.toString(),
    );
    if (index >= 0) {
      this.items[index] = session;
    } else {
      this.items.push(session);
    }
  }
}
