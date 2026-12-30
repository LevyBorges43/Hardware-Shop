import { type Either, left, right } from "#src/core/either.ts";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { PendingActionAlreadyResolvedError } from "#src/core/errors/pending-action-already-resolved-error.ts";
import { PendingActionExpiredError } from "#src/core/errors/pending-action-expired-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { ChatMessage } from "../../enterprise/entities/chat-message.ts";
import type { PendingAction } from "../../enterprise/entities/pending-action.ts";
import type { ChatMessageRepository } from "../repo/chat-message-repository.ts";
import type { PendingActionRepository } from "../repo/pending-action-repository.ts";

export interface CancelPendingActionUseCaseRequest {
  actionId: string;
  userId: string;
}

export type CancelPendingActionUseCaseResponse = Either<
  | ResourceNotFoundError
  | ForbiddenError
  | PendingActionExpiredError
  | PendingActionAlreadyResolvedError,
  {
    action: PendingAction;
  }
>;

export class CancelPendingActionUseCase {
  private pendingActionRepository: PendingActionRepository;
  private chatMessageRepository: ChatMessageRepository;

  constructor(
    pendingActionRepository: PendingActionRepository,
    chatMessageRepository: ChatMessageRepository,
  ) {
    this.pendingActionRepository = pendingActionRepository;
    this.chatMessageRepository = chatMessageRepository;
  }

  async execute({
    actionId,
    userId,
  }: CancelPendingActionUseCaseRequest): Promise<CancelPendingActionUseCaseResponse> {
    const action = await this.pendingActionRepository.findById(actionId);

    if (!action) {
      return left(new ResourceNotFoundError());
    }

    if (action.userId.toString() !== userId) {
      return left(new ForbiddenError());
    }

    const now = new Date();

    if (!action.isPending()) {
      if (action.status === "EXPIRED") {
        return left(new PendingActionExpiredError());
      }
      return left(new PendingActionAlreadyResolvedError());
    }

    if (action.isExpired(now)) {
      action.markExpired(now);
      await this.pendingActionRepository.save(action);
      return left(new PendingActionExpiredError());
    }

    action.cancel(now);
    await this.pendingActionRepository.save(action);

    await this.chatMessageRepository.create(
      ChatMessage.create({
        sessionId: action.sessionId,
        role: "SYSTEM",
        content: `Ação cancelada pelo cliente: ${action.summary}.`,
      }),
    );

    return right({ action });
  }
}
