import { beforeEach, describe, expect, it, vi } from "vitest";
import { OutboxRelay } from "./outbox-relay.ts";
import { db } from "../libs/prisma.ts";
import { DomainEvents } from "#src/core/events/domain-events.ts";
import { QuestionCreatedEvent } from "#src/domain/marketplace/enterprise/events/question-created-event.ts";

function makeRawOutbox(overrides: Record<string, unknown> = {}) {
  return {
    id: "outbox-1",
    aggregateId: "question-1",
    eventType: "QuestionCreatedEvent",
    payload: {
      id: "question-1",
      authorId: "author-1",
      productId: "product-1",
      content: "Funciona no Linux?",
      createdAt: new Date().toISOString(),
    },
    attempts: 0,
    lastError: null,
    failedAt: null,
    publishedAt: null,
    createdAt: new Date(),
    ...overrides,
  };
}

describe("OutboxRelay", () => {
  let sut: OutboxRelay;

  beforeEach(() => {
    sut = new OutboxRelay({ maxAttempts: 3 });
    DomainEvents.clearHandlers();
    vi.restoreAllMocks();
  });

  it("should process pending outbox events with SKIP LOCKED and await async handlers", async () => {
    const rawOutbox = makeRawOutbox();
    const executionOrder: string[] = [];

    const queryRawSpy = vi.fn().mockResolvedValue([rawOutbox]);
    const updateSpy = vi.fn().mockImplementation(async (args) => {
      executionOrder.push("update");
      return { ...rawOutbox, ...args.data };
    });

    vi.spyOn(db, "$transaction").mockImplementation(async (callback: any) => {
      return callback({
        $queryRaw: queryRawSpy,
        outbox: { update: updateSpy },
      });
    });

    const handler = vi.fn().mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      executionOrder.push("handler");
    });
    DomainEvents.register(handler, QuestionCreatedEvent.name);

    const count = await sut.publishPendingEvents();

    expect(count).toBe(1);
    expect(queryRawSpy).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(executionOrder).toEqual(["handler", "update"]);
    expect(updateSpy).toHaveBeenCalledWith({
      where: {
        id: "outbox-1",
      },
      data: {
        publishedAt: expect.any(Date),
        lastError: null,
      },
    });
  });

  it("should increment attempts and record lastError when a handler fails", async () => {
    const rawOutbox = makeRawOutbox({ attempts: 0 });
    const queryRawSpy = vi.fn().mockResolvedValue([rawOutbox]);
    const updateSpy = vi.fn().mockResolvedValue(rawOutbox);

    vi.spyOn(db, "$transaction").mockImplementation(async (callback: any) => {
      return callback({
        $queryRaw: queryRawSpy,
        outbox: { update: updateSpy },
      });
    });
    vi.spyOn(console, "error").mockImplementation(() => {});

    DomainEvents.register(async () => {
      throw new Error("Notification service unavailable");
    }, QuestionCreatedEvent.name);

    const count = await sut.publishPendingEvents();

    expect(count).toBe(0);
    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: "outbox-1" },
      data: {
        attempts: 1,
        lastError: "Notification service unavailable",
        failedAt: null,
      },
    });
  });

  it("should mark event as failed when maxAttempts is reached", async () => {
    const rawOutbox = makeRawOutbox({ attempts: 2 });
    const queryRawSpy = vi.fn().mockResolvedValue([rawOutbox]);
    const updateSpy = vi.fn().mockResolvedValue(rawOutbox);

    vi.spyOn(db, "$transaction").mockImplementation(async (callback: any) => {
      return callback({
        $queryRaw: queryRawSpy,
        outbox: { update: updateSpy },
      });
    });
    vi.spyOn(console, "error").mockImplementation(() => {});

    DomainEvents.register(async () => {
      throw new Error("Permanent failure");
    }, QuestionCreatedEvent.name);

    const count = await sut.publishPendingEvents();

    expect(count).toBe(0);
    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: "outbox-1" },
      data: {
        attempts: 3,
        lastError: "Permanent failure",
        failedAt: expect.any(Date),
      },
    });
  });

  it("should skip overlapping publishPendingEvents calls while already processing", async () => {
    const rawOutbox = makeRawOutbox();
    let releaseTransaction!: () => void;

    const txSpy = vi
      .spyOn(db, "$transaction")
      .mockImplementation(async (callback: any) => {
        await new Promise<void>((resolve) => {
          releaseTransaction = resolve;
        });

        return callback({
          $queryRaw: vi.fn().mockResolvedValue([rawOutbox]),
          outbox: { update: vi.fn().mockResolvedValue(rawOutbox) },
        });
      });

    const firstRun = sut.publishPendingEvents();
    const secondRun = sut.publishPendingEvents();

    expect(await secondRun).toBe(0);
    expect(txSpy).toHaveBeenCalledTimes(1);

    releaseTransaction();
    expect(await firstRun).toBe(1);
  });

  it("should delete published outbox events older than retention period", async () => {
    const deleteManySpy = vi
      .spyOn(db.outbox, "deleteMany")
      .mockResolvedValue({ count: 5 });

    const deleted = await sut.cleanupPublishedEvents(7);

    expect(deleted).toBe(5);
    expect(deleteManySpy).toHaveBeenCalledWith({
      where: {
        publishedAt: {
          lt: expect.any(Date),
        },
      },
    });
  });
});
