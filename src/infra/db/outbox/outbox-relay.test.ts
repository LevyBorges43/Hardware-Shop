import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OutboxRelay } from "./outbox-relay.ts";
import { db } from "../libs/prisma.ts";
import { DomainEvents } from "#src/core/events/domain-events.ts";
import { QuestionCreatedEvent } from "#src/domain/catalog/enterprise/events/question-created-event.ts";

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
    lockedUntil: null,
    publishedAt: null,
    createdAt: new Date(),
    ...overrides,
  };
}

describe("OutboxRelay", () => {
  let sut: OutboxRelay;

  beforeEach(() => {
    sut = new OutboxRelay({
      maxAttempts: 3,
      retryBaseDelayMs: 1000,
      retryMaxDelayMs: 10000,
    });
    DomainEvents.clearHandlers();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    sut.stop();
    vi.useRealTimers();
  });

  it("should claim pending events atomically and dispatch handlers outside a DB transaction", async () => {
    const rawOutbox = makeRawOutbox();
    const executionOrder: string[] = [];

    const txSpy = vi.spyOn(db, "$transaction");
    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValue([rawOutbox] as any);
    const updateSpy = vi
      .spyOn(db.outbox, "update")
      .mockImplementation((async (args: any) => {
        executionOrder.push("update");
        return { ...rawOutbox, ...args.data };
      }) as any);

    const handler = vi.fn().mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      executionOrder.push("handler");
    });
    DomainEvents.register(handler, QuestionCreatedEvent.name);

    const count = await sut.publishPendingEvents();

    expect(count).toBe(1);
    expect(txSpy).not.toHaveBeenCalled();
    expect(queryRawSpy).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(executionOrder).toEqual(["handler", "update"]);
    expect(updateSpy).toHaveBeenCalledWith({
      where: {
        id: "outbox-1",
      },
      data: {
        publishedAt: expect.any(Date),
        lockedUntil: null,
        lastError: null,
      },
    });
  });

  it("should increment attempts, record lastError, and set backoff lockedUntil when a handler fails", async () => {
    const rawOutbox = makeRawOutbox({ attempts: 0 });
    vi.spyOn(db, "$queryRaw").mockResolvedValue([rawOutbox] as any);
    const updateSpy = vi
      .spyOn(db.outbox, "update")
      .mockResolvedValue(rawOutbox as any);
    vi.spyOn(console, "error").mockImplementation(() => {});

    DomainEvents.register(async () => {
      throw new Error("Notification service unavailable");
    }, QuestionCreatedEvent.name);

    const before = Date.now();
    const count = await sut.publishPendingEvents();

    expect(count).toBe(0);
    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: "outbox-1" },
      data: {
        attempts: 1,
        lastError: "Notification service unavailable",
        failedAt: null,
        lockedUntil: expect.any(Date),
      },
    });

    const lockedUntil = (updateSpy.mock.calls[0][0] as any).data
      .lockedUntil as Date;
    expect(lockedUntil.getTime()).toBeGreaterThanOrEqual(before + 900);
  });

  it("should mark event as failed and clear lockedUntil when maxAttempts is reached", async () => {
    const rawOutbox = makeRawOutbox({ attempts: 2 });
    vi.spyOn(db, "$queryRaw").mockResolvedValue([rawOutbox] as any);
    const updateSpy = vi
      .spyOn(db.outbox, "update")
      .mockResolvedValue(rawOutbox as any);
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
        lockedUntil: null,
      },
    });
  });

  it("should skip overlapping publishPendingEvents calls while already processing", async () => {
    const rawOutbox = makeRawOutbox();
    let releaseClaim!: () => void;

    const queryRawSpy = vi.spyOn(db, "$queryRaw").mockImplementation((() => {
      return new Promise((resolve) => {
        releaseClaim = () => resolve([rawOutbox]);
      });
    }) as any);
    vi.spyOn(db.outbox, "update").mockResolvedValue(rawOutbox as any);

    const firstRun = sut.publishPendingEvents();
    const secondRun = sut.publishPendingEvents();

    expect(await secondRun).toBe(0);
    expect(queryRawSpy).toHaveBeenCalledTimes(1);

    releaseClaim();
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

  it("should run once on startup in ondemand mode and stay completely idle with zero timers when empty", async () => {
    vi.useFakeTimers();

    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValueOnce([] as any) // initial claim
      .mockResolvedValueOnce([{ nextLockedUntil: null }] as any); // startup scheduled-retry check
    const deleteManySpy = vi
      .spyOn(db.outbox, "deleteMany")
      .mockResolvedValue({ count: 0 });

    sut.start({ mode: "ondemand" });
    await sut.waitForIdle();

    expect(queryRawSpy).toHaveBeenCalledTimes(2);
    expect(deleteManySpy).not.toHaveBeenCalled();

    // Advance 1 hour: Neon stays asleep (zero additional queries)
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(queryRawSpy).toHaveBeenCalledTimes(2);
  });

  it("should drain on notify() in ondemand mode, piggyback cleanup, and stop when empty", async () => {
    vi.useFakeTimers();

    const rawOutbox = makeRawOutbox();
    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValueOnce([] as any) // startup claim
      .mockResolvedValueOnce([{ nextLockedUntil: null }] as any) // startup retry check
      .mockResolvedValueOnce([rawOutbox] as any); // notify claim
    vi.spyOn(db.outbox, "update").mockResolvedValue(rawOutbox as any);
    const deleteManySpy = vi
      .spyOn(db.outbox, "deleteMany")
      .mockResolvedValue({ count: 2 });

    const handler = vi.fn().mockResolvedValue(undefined);
    DomainEvents.register(handler, QuestionCreatedEvent.name);

    sut.start({ mode: "ondemand" });
    await sut.waitForIdle();

    sut.notify();
    await sut.waitForIdle();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(deleteManySpy).toHaveBeenCalledTimes(1);
    expect(queryRawSpy).toHaveBeenCalledTimes(3);

    // Stay completely silent afterwards
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(queryRawSpy).toHaveBeenCalledTimes(3);
  });

  it("should re-check queue when notify() arrives mid-drain so no event is missed", async () => {
    const firstEvent = makeRawOutbox({ id: "outbox-1" });
    const secondEvent = makeRawOutbox({ id: "outbox-2" });

    let releaseFirstHandler!: () => void;
    const handler = vi.fn().mockImplementation(async () => {
      if (handler.mock.calls.length === 1) {
        await new Promise<void>((resolve) => {
          releaseFirstHandler = resolve;
        });
      }
    });
    DomainEvents.register(handler, QuestionCreatedEvent.name);

    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValueOnce([] as any) // startup claim
      .mockResolvedValueOnce([{ nextLockedUntil: null }] as any) // startup retry check
      .mockResolvedValueOnce([firstEvent] as any) // first notify pass
      .mockResolvedValueOnce([secondEvent] as any); // follow-up pass triggered mid-drain
    vi.spyOn(db.outbox, "update").mockResolvedValue(firstEvent as any);
    vi.spyOn(db.outbox, "deleteMany").mockResolvedValue({ count: 0 });

    sut.start({ mode: "ondemand" });
    await sut.waitForIdle();

    sut.notify();
    // Wait a microtask so first handler is executing
    await Promise.resolve();
    await Promise.resolve();

    // Another commit notifies while first event is still dispatching
    sut.notify();

    releaseFirstHandler();
    await sut.waitForIdle();

    expect(handler).toHaveBeenCalledTimes(2);
    expect(queryRawSpy).toHaveBeenCalledTimes(4);
  });

  it("should schedule a one-shot backoff retry on transient failure and go silent after recovery", async () => {
    vi.useFakeTimers();

    const failingEvent = makeRawOutbox({ id: "outbox-retry", attempts: 0 });
    const retryEvent = makeRawOutbox({ id: "outbox-retry", attempts: 1 });

    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValueOnce([] as any) // startup claim
      .mockResolvedValueOnce([{ nextLockedUntil: null }] as any) // startup retry check
      .mockResolvedValueOnce([failingEvent] as any) // initial notify -> fails
      .mockResolvedValueOnce([retryEvent] as any) // one-shot retry -> succeeds
      .mockResolvedValueOnce([{ nextLockedUntil: null }] as any); // post-retry check
    vi.spyOn(db.outbox, "update").mockResolvedValue(failingEvent as any);
    vi.spyOn(db.outbox, "deleteMany").mockResolvedValue({ count: 0 });
    vi.spyOn(console, "error").mockImplementation(() => {});

    let shouldFail = true;
    DomainEvents.register(async () => {
      if (shouldFail) {
        shouldFail = false;
        throw new Error("Temporary error");
      }
    }, QuestionCreatedEvent.name);

    sut.start({ mode: "ondemand" });
    await sut.waitForIdle();

    sut.notify();
    await sut.waitForIdle();

    expect(queryRawSpy).toHaveBeenCalledTimes(3);

    // Advance by retryBaseDelayMs (1000ms) -> triggers the single retry
    await vi.advanceTimersByTimeAsync(1000);
    await sut.waitForIdle();

    expect(queryRawSpy).toHaveBeenCalledTimes(5);

    // After recovery, zero additional queries forever
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(queryRawSpy).toHaveBeenCalledTimes(5);
  });

  it("should preserve pending retry timer if notify() runs for another event before retry is due", async () => {
    vi.useFakeTimers();

    const failingEvent = makeRawOutbox({ id: "outbox-a", attempts: 0 });
    const healthyEvent = makeRawOutbox({ id: "outbox-b", attempts: 0 });
    const retriedEvent = makeRawOutbox({ id: "outbox-a", attempts: 1 });

    const queryRawSpy = vi
      .spyOn(db, "$queryRaw")
      .mockResolvedValueOnce([] as any) // startup claim
      .mockResolvedValueOnce([{ nextLockedUntil: null }] as any) // startup retry check
      .mockResolvedValueOnce([failingEvent] as any) // notify #1 -> event A fails (retry in 1000ms)
      .mockResolvedValueOnce([healthyEvent] as any) // notify #2 at +300ms -> event B succeeds
      .mockResolvedValueOnce([retriedEvent] as any) // preserved timer at +1000ms -> event A succeeds
      .mockResolvedValueOnce([{ nextLockedUntil: null }] as any); // post-retry check
    vi.spyOn(db.outbox, "update").mockResolvedValue(healthyEvent as any);
    vi.spyOn(db.outbox, "deleteMany").mockResolvedValue({ count: 0 });
    vi.spyOn(console, "error").mockImplementation(() => {});

    let failFirstA = true;
    const dispatchedIds: string[] = [];
    DomainEvents.register(async (event: any) => {
      const id = event.getAggregateId().toString();
      if (failFirstA) {
        failFirstA = false;
        throw new Error("Transient A error");
      }
      dispatchedIds.push(id);
    }, QuestionCreatedEvent.name);

    sut.start({ mode: "ondemand" });
    await sut.waitForIdle();

    sut.notify();
    await sut.waitForIdle();

    await vi.advanceTimersByTimeAsync(300);
    sut.notify();
    await sut.waitForIdle();

    expect(dispatchedIds).toHaveLength(1);

    // Remaining ~700ms should still fire the preserved retry timer for Event A
    await vi.advanceTimersByTimeAsync(750);
    await sut.waitForIdle();

    expect(dispatchedIds).toHaveLength(2);
    expect(queryRawSpy).toHaveBeenCalledTimes(6);
  });
});
