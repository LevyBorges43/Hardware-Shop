import type { ChatMessageRepository } from "#src/domain/ai-assistant/app/repo/chat-message-repository.ts";
import type { ChatMessage } from "#src/domain/ai-assistant/enterprise/entities/chat-message.ts";

export class InMemoryChatMessageRepository implements ChatMessageRepository {
  public items: ChatMessage[] = [];

  async create(message: ChatMessage): Promise<ChatMessage> {
    this.items.push(message);
    return message;
  }

  async findRecentBySessionId(
    sessionId: string,
    limit: number,
  ): Promise<ChatMessage[]> {
    const sessionMessages = this.items.filter(
      (item) => item.sessionId.toString() === sessionId,
    );
    return sessionMessages.slice(-limit);
  }
}
