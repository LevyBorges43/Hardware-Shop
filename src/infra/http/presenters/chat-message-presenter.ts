import type { ChatMessage } from "#src/domain/ai-assistant/enterprise/entities/chat-message.ts";

export class ChatMessagePresenter {
  static toHTTP(message: ChatMessage) {
    return {
      id: message.id.toString(),
      sessionId: message.sessionId.toString(),
      role: message.role,
      content: message.content,
      createdAt: message.createdAt,
    };
  }
}
