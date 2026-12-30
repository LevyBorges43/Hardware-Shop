import { type Either, right } from "#src/core/either.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ChatSession } from "../../enterprise/entities/chat-session.ts";
import type { ChatSessionRepository } from "../repo/chat-session-repository.ts";

export interface CreateChatSessionUseCaseRequest {
  userId: string;
  title?: string | null;
}

export type CreateChatSessionUseCaseResponse = Either<
  never,
  {
    session: ChatSession;
  }
>;

export class CreateChatSessionUseCase {
  private chatSessionRepository: ChatSessionRepository;

  constructor(chatSessionRepository: ChatSessionRepository) {
    this.chatSessionRepository = chatSessionRepository;
  }

  async execute({
    userId,
    title,
  }: CreateChatSessionUseCaseRequest): Promise<CreateChatSessionUseCaseResponse> {
    const session = ChatSession.create({
      userId: new UniqueEntityId(userId),
      title: title?.trim() || null,
    });

    await this.chatSessionRepository.create(session);

    return right({ session });
  }
}
