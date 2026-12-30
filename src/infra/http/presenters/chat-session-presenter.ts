import type { ChatSession } from "#src/domain/ai-assistant/enterprise/entities/chat-session.ts";

export class ChatSessionPresenter {
  static toHTTP(session: ChatSession) {
    return {
      id: session.id.toString(),
      userId: session.userId.toString(),
      title: session.title,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }
}
