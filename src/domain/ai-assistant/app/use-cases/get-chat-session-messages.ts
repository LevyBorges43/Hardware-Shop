import { type Either, left, right } from "#src/core/either.ts";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { ChatMessage } from "../../enterprise/entities/chat-message.ts";
import type { ChatSession } from "../../enterprise/entities/chat-session.ts";
import type { PendingAction } from "../../enterprise/entities/pending-action.ts";
import type { ChatMessageRepository } from "../repo/chat-message-repository.ts";
import type { ChatSessionRepository } from "../repo/chat-session-repository.ts";
import type { PendingActionRepository } from "../repo/pending-action-repository.ts";

export interface GetChatSessionMessagesUseCaseRequest {
  sessionId: string;
  userId: string;
  limit?: number;
}

export type GetChatSessionMessagesUseCaseResponse = Either<
  ResourceNotFoundError | ForbiddenError,
  {
    session: ChatSession;
    messages: ChatMessage[];
    pendingActions: PendingAction[];
  }
>;

export class GetChatSessionMessagesUseCase {
  private chatSessionRepository: ChatSessionRepository;
  private chatMessageRepository: ChatMessageRepository;
  private pendingActionRepository: PendingActionRepository;

  constructor(
    chatSessionRepository: ChatSessionRepository,
    chatMessageRepository: ChatMessageRepository,
    pendingActionRepository: PendingActionRepository,
  ) {
    this.chatSessionRepository = chatSessionRepository;
    this.chatMessageRepository = chatMessageRepository;
    this.pendingActionRepository = pendingActionRepository;
  }

  async execute({
    sessionId,
    userId,
    limit = 100,
  }: GetChatSessionMessagesUseCaseRequest): Promise<GetChatSessionMessagesUseCaseResponse> {
    const session = await this.chatSessionRepository.findById(sessionId);

    if (!session) {
      return left(new ResourceNotFoundError());
    }

    if (session.userId.toString() !== userId) {
      return left(new ForbiddenError());
    }

    const [messages, pendingCandidates] = await Promise.all([
      this.chatMessageRepository.findRecentBySessionId(sessionId, limit),
      this.pendingActionRepository.findPendingBySessionId(sessionId),
    ]);

    const now = new Date();
    const activePendingActions: PendingAction[] = [];

    for (const action of pendingCandidates) {
      if (action.isExpired(now)) {
        action.markExpired(now);
        await this.pendingActionRepository.save(action);
      } else {
        activePendingActions.push(action);
      }
    }

    return right({
      session,
      messages,
      pendingActions: activePendingActions,
    });
  }
}
