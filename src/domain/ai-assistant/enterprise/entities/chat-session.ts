import { Entity } from "#src/core/entity.ts";
import type { Optional } from "#src/core/types/optional.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export interface ChatSessionProps {
  userId: UniqueEntityId;
  title: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class ChatSession extends Entity<ChatSessionProps> {
  get userId() {
    return this.props.userId;
  }

  get title() {
    return this.props.title;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  updateTitle(title: string) {
    this.props.title = title;
    this.props.updatedAt = new Date();
  }

  touch() {
    this.props.updatedAt = new Date();
  }

  registerMessageActivity(content: string) {
    if (!this.props.title) {
      const autoTitle =
        content.length > 60 ? `${content.slice(0, 57)}...` : content;
      this.updateTitle(autoTitle);
      return;
    }

    this.touch();
  }

  static create(
    props: Optional<ChatSessionProps, "title" | "createdAt" | "updatedAt">,
    id?: UniqueEntityId,
  ) {
    const now = new Date();
    return new ChatSession(
      {
        userId: props.userId,
        title: props.title ?? null,
        createdAt: props.createdAt ?? now,
        updatedAt: props.updatedAt ?? now,
      },
      id,
    );
  }
}
