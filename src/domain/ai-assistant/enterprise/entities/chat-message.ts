import { Entity } from "#src/core/entity.ts";
import type { Optional } from "#src/core/types/optional.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export type ChatMessageRole = "USER" | "ASSISTANT" | "SYSTEM";

export interface ChatMessageProps {
  sessionId: UniqueEntityId;
  role: ChatMessageRole;
  content: string;
  createdAt: Date;
}

export class ChatMessage extends Entity<ChatMessageProps> {
  get sessionId() {
    return this.props.sessionId;
  }

  get role() {
    return this.props.role;
  }

  get content() {
    return this.props.content;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  static create(
    props: Optional<ChatMessageProps, "createdAt">,
    id?: UniqueEntityId,
  ) {
    return new ChatMessage(
      {
        sessionId: props.sessionId,
        role: props.role,
        content: props.content,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );
  }
}
