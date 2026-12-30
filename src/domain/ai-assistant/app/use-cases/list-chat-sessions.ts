import { type Either, right } from "#src/core/either.ts";
import type { ChatSession } from "../../enterprise/entities/chat-session.ts";
import type { ChatSessionRepository } from "../repo/chat-session-repository.ts";

export interface ListChatSessionsUseCaseRequest {
  userId: string;
}

export type ListChatSessionsUseCaseResponse = Either<
  never,
  {
    sessions: ChatSession[];
  }
>;

export class ListChatSessionsUseCase {
  private chatSessionRepository: ChatSessionRepository;

  constructor(chatSessionRepository: ChatSessionRepository) {
    this.chatSessionRepository = chatSessionRepository;
  }

  async execute({
    userId,
  }: ListChatSessionsUseCaseRequest): Promise<ListChatSessionsUseCaseResponse> {
    const sessions = await this.chatSessionRepository.findManyByUserId(userId);

    return right({ sessions });
  }
}
