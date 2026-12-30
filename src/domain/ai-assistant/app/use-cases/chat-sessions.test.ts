import { beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { InMemoryChatMessageRepository } from "#test/repo/in-memory-chat-message-repository.ts";
import { InMemoryChatSessionRepository } from "#test/repo/in-memory-chat-session-repository.ts";
import { InMemoryPendingActionRepository } from "#test/repo/in-memory-pending-action-repository.ts";
import { ChatMessage } from "../../enterprise/entities/chat-message.ts";
import { PendingAction } from "../../enterprise/entities/pending-action.ts";
import { CreateChatSessionUseCase } from "./create-chat-session.ts";
import { GetChatSessionMessagesUseCase } from "./get-chat-session-messages.ts";
import { ListChatSessionsUseCase } from "./list-chat-sessions.ts";

describe("Chat Sessions Use Cases", () => {
  let sessionRepo: InMemoryChatSessionRepository;
  let messageRepo: InMemoryChatMessageRepository;
  let actionRepo: InMemoryPendingActionRepository;
  let createSession: CreateChatSessionUseCase;
  let listSessions: ListChatSessionsUseCase;
  let getMessages: GetChatSessionMessagesUseCase;

  beforeEach(() => {
    sessionRepo = new InMemoryChatSessionRepository();
    messageRepo = new InMemoryChatMessageRepository();
    actionRepo = new InMemoryPendingActionRepository();
    createSession = new CreateChatSessionUseCase(sessionRepo);
    listSessions = new ListChatSessionsUseCase(sessionRepo);
    getMessages = new GetChatSessionMessagesUseCase(
      sessionRepo,
      messageRepo,
      actionRepo,
    );
  });

  it("should create, list, and retrieve session messages with active pending actions", async () => {
    const created = await createSession.execute({
      userId: "user-1",
      title: "PC Gamer",
    });

    expect(created).toBeRight();
    if (!created.isRight()) return;

    const sessionId = created.value.session.id.toString();

    await messageRepo.create(
      ChatMessage.create({
        sessionId: created.value.session.id,
        role: "USER",
        content: "Olá",
      }),
    );

    const activeAction = PendingAction.create({
      sessionId: created.value.session.id,
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "GPU",
      payload: { items: [], totalValue: 0 },
    });
    const expiredAction = PendingAction.create({
      sessionId: created.value.session.id,
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "Old GPU",
      payload: { items: [], totalValue: 0 },
      expiresAt: new Date(Date.now() - 10_000),
    });
    await actionRepo.create(activeAction);
    await actionRepo.create(expiredAction);

    const listed = await listSessions.execute({ userId: "user-1" });
    expect(listed).toBeRight();
    if (listed.isRight()) {
      expect(listed.value.sessions).toHaveLength(1);
    }

    const fetched = await getMessages.execute({
      sessionId,
      userId: "user-1",
    });
    expect(fetched).toBeRight();
    if (fetched.isRight()) {
      expect(fetched.value.messages).toHaveLength(1);
      expect(fetched.value.pendingActions).toHaveLength(1);
      expect(fetched.value.pendingActions[0].id.toString()).toBe(
        activeAction.id.toString(),
      );
      expect(expiredAction.status).toBe("EXPIRED");
    }

    const forbidden = await getMessages.execute({
      sessionId,
      userId: "other-user",
    });
    expect(forbidden).toBeLeft();
    if (forbidden.isLeft()) {
      expect(forbidden.value).toBeInstanceOf(ForbiddenError);
    }
  });
});
