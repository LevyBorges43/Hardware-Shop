import { beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { PendingActionAlreadyResolvedError } from "#src/core/errors/pending-action-already-resolved-error.ts";
import { PendingActionExpiredError } from "#src/core/errors/pending-action-expired-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { InMemoryChatMessageRepository } from "#test/repo/in-memory-chat-message-repository.ts";
import { InMemoryPendingActionRepository } from "#test/repo/in-memory-pending-action-repository.ts";
import { PendingAction } from "../../enterprise/entities/pending-action.ts";
import { CancelPendingActionUseCase } from "./cancel-pending-action.ts";

let pendingActionRepository: InMemoryPendingActionRepository;
let chatMessageRepository: InMemoryChatMessageRepository;
let sut: CancelPendingActionUseCase;

describe("CancelPendingActionUseCase", () => {
  beforeEach(() => {
    pendingActionRepository = new InMemoryPendingActionRepository();
    chatMessageRepository = new InMemoryChatMessageRepository();
    sut = new CancelPendingActionUseCase(
      pendingActionRepository,
      chatMessageRepository,
    );
  });

  it("should cancel a pending action and log context in the session history", async () => {
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "Adicionar PC Gamer RTX 4060",
      payload: { items: [], totalValue: 0 },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "user-1",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.action.status).toBe("CANCELED");
      expect(result.value.action.resolvedAt).toBeInstanceOf(Date);
      expect(chatMessageRepository.items).toHaveLength(1);
      expect(chatMessageRepository.items[0].role).toBe("SYSTEM");
      expect(chatMessageRepository.items[0].content).toContain(
        "Adicionar PC Gamer RTX 4060",
      );
    }
  });

  it("should return ForbiddenError when another user tries to cancel", async () => {
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-owner"),
      type: "ADD_TO_CART",
      summary: "Ação de outro usuário",
      payload: { items: [], totalValue: 0 },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "other-user",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(ForbiddenError);
    }
  });

  it("should return PendingActionAlreadyResolvedError when already canceled", async () => {
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "Já cancelada",
      status: "CANCELED",
      payload: { items: [], totalValue: 0 },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "user-1",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(PendingActionAlreadyResolvedError);
    }
  });

  it("should return PendingActionExpiredError when expired", async () => {
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "Expirada",
      payload: { items: [], totalValue: 0 },
      expiresAt: new Date(Date.now() - 10_000),
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "user-1",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(PendingActionExpiredError);
    }
  });
});
