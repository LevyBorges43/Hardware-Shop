import { beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";
import { PrismaAnswerRepository } from "#src/infra/db/repo/prisma-answer-repository.ts";
import { OnQuestionCreated } from "#src/domain/notification/app/subscriber/on-question-created.ts";
import { OnAnswerQuestionCreated } from "#src/domain/notification/app/subscriber/on-answer-question-created.ts";
import { SendNotificationUseCase } from "#src/domain/notification/app/use-case/send-notification.ts";
import { InMemoryNotificationsRepository } from "#test/repo/in-memory-notification-repository.ts";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { makeQuestion } from "#test/factories/makeQuestion.ts";
import { makeAnswerQuestion } from "#test/factories/make-answer.ts";
import { db } from "#src/infra/db/libs/prisma.ts";
import { waitFor } from "#test/utils/wait-for.ts";
import { DomainEvents } from "#src/core/events/domain-events.ts";
import { outboxRelay } from "#src/infra/db/outbox/outbox-relay.ts";

describe("Outbox pattern on Question and Answer events dispatch", () => {
  let inMemoryNotificationsRepository: InMemoryNotificationsRepository;
  let inMemoryProductRepository: InMemoryProductsRepository;
  let inMemoryQuestionRepository: InMemoryQuestionRepository;
  let sendNotificationUseCase: SendNotificationUseCase;

  let prismaQuestionRepository: PrismaQuestionRepository;
  let prismaAnswerRepository: PrismaAnswerRepository;

  beforeEach(() => {
    DomainEvents.clearHandlers();
    DomainEvents.clearMarkedAggregates();

    inMemoryNotificationsRepository = new InMemoryNotificationsRepository();
    inMemoryProductRepository = new InMemoryProductsRepository();
    inMemoryQuestionRepository = new InMemoryQuestionRepository();

    sendNotificationUseCase = new SendNotificationUseCase(
      inMemoryNotificationsRepository
    );

    new OnQuestionCreated(inMemoryProductRepository, sendNotificationUseCase);
    new OnAnswerQuestionCreated(inMemoryQuestionRepository, sendNotificationUseCase);

    prismaQuestionRepository = new PrismaQuestionRepository();
    prismaAnswerRepository = new PrismaAnswerRepository();

    vi.restoreAllMocks();
  });

  it("should save Question and outbox event transactionally without dispatching in memory", async () => {
    const product = await makeProduct();
    inMemoryProductRepository.products.push(product);

    const question = await makeQuestion({
      productId: product.id,
      content: "Qual é a garantia deste produto?",
    });

    const outboxCreateSpy = vi.fn().mockResolvedValue({
      id: "outbox-1",
      aggregateId: question.id.toString(),
      eventType: "QuestionCreatedEvent",
      payload: {},
      publishedAt: null,
      createdAt: new Date(),
    });

    const questionUpsertSpy = vi.fn().mockResolvedValue({
      id: question.id.toString(),
      productId: question.productId.toString(),
      authorId: question.authorId.toString(),
      content: question.content,
      createdAt: question.createdAt,
    });

    vi.spyOn(db, "$transaction").mockImplementation(async (callback: any) => {
      return callback({
        question: { upsert: questionUpsertSpy },
        outbox: { create: outboxCreateSpy },
      });
    });

    const notifySpy = vi.spyOn(outboxRelay, "notify");

    await prismaQuestionRepository.save(question);

    expect(questionUpsertSpy).toHaveBeenCalled();
    expect(outboxCreateSpy).toHaveBeenCalledWith({
      data: expect.objectContaining({
        aggregateId: question.id.toString(),
        eventType: "QuestionCreatedEvent",
      }),
    });
    expect(question.domainEvents).toHaveLength(0);
    expect(notifySpy).toHaveBeenCalledTimes(1);
    expect(inMemoryNotificationsRepository.items).toHaveLength(0);
  });

  it("should save Answer and outbox event transactionally without dispatching in memory", async () => {
    const question = await makeQuestion();
    inMemoryQuestionRepository.items.push(question);

    const answer = await makeAnswerQuestion({
      questionId: question.id,
      content: "A garantia é de 12 meses de fábrica.",
    });

    const outboxCreateSpy = vi.fn().mockResolvedValue({
      id: "outbox-2",
      aggregateId: answer.id.toString(),
      eventType: "AnswerQuestionsCreatedEvent",
      payload: {},
      publishedAt: null,
      createdAt: new Date(),
    });

    const answerUpsertSpy = vi.fn().mockResolvedValue({
      id: answer.id.toString(),
      authorId: answer.authorId.toString(),
      productId: answer.productId.toString(),
      questionId: answer.questionId.toString(),
      content: answer.content,
      createdAt: answer.createdAt,
      updatedAt: answer.updatedAt ?? new Date(),
    });

    vi.spyOn(db, "$transaction").mockImplementation(async (callback: any) => {
      return callback({
        answer: { upsert: answerUpsertSpy },
        outbox: { create: outboxCreateSpy },
      });
    });

    const notifySpy = vi.spyOn(outboxRelay, "notify");

    await prismaAnswerRepository.save(answer);

    expect(answerUpsertSpy).toHaveBeenCalled();
    expect(outboxCreateSpy).toHaveBeenCalledWith({
      data: expect.objectContaining({
        aggregateId: answer.id.toString(),
        eventType: "AnswerQuestionsCreatedEvent",
      }),
    });
    expect(answer.domainEvents).toHaveLength(0);
    expect(notifySpy).toHaveBeenCalledTimes(1);
    expect(inMemoryNotificationsRepository.items).toHaveLength(0);
  });

  it("should allow OutboxRelay to process outbox records from DB and dispatch notifications", async () => {
    const product = await makeProduct();
    inMemoryProductRepository.products.push(product);

    const rawOutboxQuestion = {
      id: "outbox-123",
      aggregateId: "question-123",
      eventType: "QuestionCreatedEvent",
      payload: {
        id: "question-123",
        authorId: "author-123",
        productId: product.id.toString(),
        content: "Vocês entregam para o Nordeste?",
        createdAt: new Date().toISOString(),
      },
      attempts: 0,
      lastError: null,
      failedAt: null,
      publishedAt: null,
      createdAt: new Date(),
    };

    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValue([rawOutboxQuestion] as any);
    const outboxUpdateSpy = vi
      .spyOn(db.outbox, "update")
      .mockResolvedValue({
        ...rawOutboxQuestion,
        publishedAt: new Date(),
      } as any);

    const publishedCount = await outboxRelay.publishPendingEvents();

    expect(publishedCount).toBe(1);
    expect(queryRawSpy).toHaveBeenCalledTimes(1);
    expect(outboxUpdateSpy).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(inMemoryNotificationsRepository.items).toHaveLength(1);
      expect(inMemoryNotificationsRepository.items[0].recipientId.toString()).toBe(
        product.authorId.toString()
      );
      expect(inMemoryNotificationsRepository.items[0].eventType.value).toBe(
        "QUESTION_CREATED"
      );
      expect(inMemoryNotificationsRepository.items[0].title).toBe(
        `New question on ${product.name}`
      );
    });
  });
});
