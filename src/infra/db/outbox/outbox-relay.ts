import type { Outbox as PrismaOutbox } from "#generated/prisma";
import { DomainEvents } from "#src/core/events/domain-events.ts";
import { db } from "../libs/prisma.ts";
import { OutboxEventMapper } from "./outbox-event-mapper.ts";

export type OutboxRelayMode = "ondemand" | "polling";

export interface OutboxRelayOptions {
  mode?: OutboxRelayMode;
  maxAttempts?: number;
  retentionDays?: number;
  cleanupIntervalMs?: number;
  pollIntervalMs?: number;
  leaseDurationMs?: number;
  retryBaseDelayMs?: number;
  retryMaxDelayMs?: number;
  batchSize?: number;
}

export interface OutboxRelayStartOptions {
  mode?: OutboxRelayMode;
  pollIntervalMs?: number;
}

interface BatchResult {
  claimedCount: number;
  publishedCount: number;
  nextRetryDelayMs: number | null;
}

const DEFAULT_MODE: OutboxRelayMode = "ondemand";
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_RETENTION_DAYS = 7;
const DEFAULT_CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_POLL_INTERVAL_MS = 5_000;
const DEFAULT_LEASE_DURATION_MS = 60_000;
const DEFAULT_RETRY_BASE_DELAY_MS = 5_000;
const DEFAULT_RETRY_MAX_DELAY_MS = 120_000;
const DEFAULT_BATCH_SIZE = 20;

export class OutboxRelay {
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private stopRequested = false;
  private isProcessing = false;
  private hasPendingNotification = false;
  private activeCycle: Promise<number> | null = null;
  private lastCleanupAt = 0;
  private consecutiveInfraErrors = 0;
  private scheduledRetryAt: number | null = null;

  private mode: OutboxRelayMode;
  private pollIntervalMs: number;
  private readonly maxAttempts: number;
  private readonly retentionDays: number;
  private readonly cleanupIntervalMs: number;
  private readonly leaseDurationMs: number;
  private readonly retryBaseDelayMs: number;
  private readonly retryMaxDelayMs: number;
  private readonly batchSize: number;

  constructor(options: OutboxRelayOptions = {}) {
    this.mode = options.mode ?? DEFAULT_MODE;
    this.maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    this.retentionDays = options.retentionDays ?? DEFAULT_RETENTION_DAYS;
    this.cleanupIntervalMs =
      options.cleanupIntervalMs ?? DEFAULT_CLEANUP_INTERVAL_MS;
    this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
    this.leaseDurationMs = options.leaseDurationMs ?? DEFAULT_LEASE_DURATION_MS;
    this.retryBaseDelayMs =
      options.retryBaseDelayMs ?? DEFAULT_RETRY_BASE_DELAY_MS;
    this.retryMaxDelayMs = options.retryMaxDelayMs ?? DEFAULT_RETRY_MAX_DELAY_MS;
    this.batchSize = options.batchSize ?? DEFAULT_BATCH_SIZE;
  }

  private computeRetryDelayMs(attempt: number): number {
    const exponent = Math.max(0, attempt - 1);
    return Math.min(
      this.retryBaseDelayMs * 2 ** exponent,
      this.retryMaxDelayMs
    );
  }

  private clearTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private async claimPendingEvents(batchSize: number): Promise<PrismaOutbox[]> {
    const leaseExpiresAt = new Date(Date.now() + this.leaseDurationMs);

    const claimedEvents = await db.$queryRaw<PrismaOutbox[]>`
      UPDATE "Outbox"
      SET "lockedUntil" = ${leaseExpiresAt}
      WHERE "id" IN (
        SELECT "id"
        FROM "Outbox"
        WHERE "publishedAt" IS NULL
          AND "failedAt" IS NULL
          AND ("lockedUntil" IS NULL OR "lockedUntil" <= NOW())
        ORDER BY "createdAt" ASC
        LIMIT ${batchSize}
        FOR UPDATE SKIP LOCKED
      )
      RETURNING *
    `;

    return [...claimedEvents].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }

  private async findNextScheduledRetryDelayMs(): Promise<number | null> {
    const rows = await db.$queryRaw<Array<{ nextLockedUntil: Date | null }>>`
      SELECT MIN("lockedUntil") AS "nextLockedUntil"
      FROM "Outbox"
      WHERE "publishedAt" IS NULL
        AND "failedAt" IS NULL
        AND "lockedUntil" IS NOT NULL
    `;

    const nextLockedUntil = rows[0]?.nextLockedUntil;
    if (!nextLockedUntil) {
      return null;
    }

    return Math.max(0, new Date(nextLockedUntil).getTime() - Date.now());
  }

  private async processBatch(batchSize: number): Promise<BatchResult> {
    const claimedEvents = await this.claimPendingEvents(batchSize);

    let publishedCount = 0;
    let nextRetryDelayMs: number | null = null;

    for (const rawOutbox of claimedEvents) {
      try {
        const domainEvent = OutboxEventMapper.toDomainEvent(rawOutbox);

        if (domainEvent) {
          await DomainEvents.dispatch(domainEvent);
        }

        await db.outbox.update({
          where: {
            id: rawOutbox.id,
          },
          data: {
            publishedAt: new Date(),
            lockedUntil: null,
            lastError: null,
          },
        });

        publishedCount++;
      } catch (error) {
        const nextAttempts = (rawOutbox.attempts ?? 0) + 1;
        const isPermanentFailure = nextAttempts >= this.maxAttempts;
        const retryDelayMs = this.computeRetryDelayMs(nextAttempts);
        const errorMessage =
          error instanceof Error ? error.message : String(error);

        await db.outbox.update({
          where: {
            id: rawOutbox.id,
          },
          data: {
            attempts: nextAttempts,
            lastError: errorMessage,
            failedAt: isPermanentFailure ? new Date() : null,
            lockedUntil: isPermanentFailure
              ? null
              : new Date(Date.now() + retryDelayMs),
          },
        });

        if (!isPermanentFailure) {
          nextRetryDelayMs =
            nextRetryDelayMs === null
              ? retryDelayMs
              : Math.min(nextRetryDelayMs, retryDelayMs);
        }

        console.error(
          `Error processing outbox event ${rawOutbox.id} (attempt ${nextAttempts}/${this.maxAttempts}):`,
          error
        );
      }
    }

    return {
      claimedCount: claimedEvents.length,
      publishedCount,
      nextRetryDelayMs,
    };
  }

  async publishPendingEvents(batchSize = this.batchSize): Promise<number> {
    if (this.isProcessing) {
      return 0;
    }

    this.isProcessing = true;

    const cycle = (async () => {
      try {
        const result = await this.processBatch(batchSize);
        return result.publishedCount;
      } finally {
        this.isProcessing = false;
        this.activeCycle = null;
      }
    })();

    this.activeCycle = cycle;
    return cycle;
  }

  async drain(
    batchSize = this.batchSize,
    options: { checkScheduledRetries?: boolean } = {}
  ): Promise<number> {
    if (this.isProcessing) {
      this.hasPendingNotification = true;
      return 0;
    }

    this.isProcessing = true;

    const cycle = (async () => {
      let totalPublished = 0;
      let totalClaimed = 0;
      let earliestRetryDelayMs: number | null = null;

      try {
        let shouldContinue = true;

        while (shouldContinue && !this.stopRequested) {
          this.hasPendingNotification = false;

          const result = await this.processBatch(batchSize);
          totalClaimed += result.claimedCount;
          totalPublished += result.publishedCount;

          if (result.nextRetryDelayMs !== null) {
            earliestRetryDelayMs =
              earliestRetryDelayMs === null
                ? result.nextRetryDelayMs
                : Math.min(earliestRetryDelayMs, result.nextRetryDelayMs);
          }

          shouldContinue =
            result.claimedCount === batchSize || this.hasPendingNotification;
        }

        this.consecutiveInfraErrors = 0;

        if (totalClaimed > 0) {
          const now = Date.now();
          if (now - this.lastCleanupAt >= this.cleanupIntervalMs) {
            this.lastCleanupAt = now;
            await this.cleanupPublishedEvents();
          }
        }

        if (this.isRunning && this.mode === "ondemand") {
          let retryDelayMs = earliestRetryDelayMs;

          if (this.scheduledRetryAt !== null) {
            const remainingMs = this.scheduledRetryAt - Date.now();
            if (remainingMs > 0) {
              retryDelayMs =
                retryDelayMs === null
                  ? remainingMs
                  : Math.min(retryDelayMs, remainingMs);
            } else {
              this.scheduledRetryAt = null;
            }
          }

          if (retryDelayMs === null && options.checkScheduledRetries) {
            retryDelayMs = await this.findNextScheduledRetryDelayMs();
          }

          if (retryDelayMs !== null) {
            this.scheduleOneShotRetry(retryDelayMs);
          }
        }

        return totalPublished;
      } catch (error) {
        console.error("Error draining outbox events:", error);

        if (this.isRunning && this.mode === "ondemand") {
          this.consecutiveInfraErrors++;

          if (this.consecutiveInfraErrors <= this.maxAttempts) {
            const backoffMs = this.computeRetryDelayMs(
              this.consecutiveInfraErrors
            );
            this.scheduleOneShotRetry(backoffMs);
          }
        }

        return totalPublished;
      } finally {
        this.isProcessing = false;
        this.activeCycle = null;
      }
    })();

    this.activeCycle = cycle;
    return cycle;
  }

  async cleanupPublishedEvents(
    retentionDays = this.retentionDays
  ): Promise<number> {
    const cutoffDate = new Date(
      Date.now() - retentionDays * 24 * 60 * 60 * 1000
    );

    const result = await db.outbox.deleteMany({
      where: {
        publishedAt: {
          lt: cutoffDate,
        },
      },
    });

    return result.count;
  }

  private scheduleOneShotRetry(delayMs: number): void {
    if (!this.isRunning || this.mode !== "ondemand") return;

    const safeDelayMs = Math.max(0, delayMs);
    this.clearTimer();
    this.scheduledRetryAt = Date.now() + safeDelayMs;

    this.timer = setTimeout(() => {
      this.timer = null;
      this.scheduledRetryAt = null;
      if (!this.isRunning || this.mode !== "ondemand") return;
      void this.drain(this.batchSize, { checkScheduledRetries: true });
    }, safeDelayMs);

    this.timer.unref?.();
  }

  private scheduleNextPoll(intervalMs: number): void {
    if (!this.isRunning || this.mode !== "polling") return;

    this.clearTimer();

    this.timer = setTimeout(async () => {
      this.timer = null;

      try {
        await this.drain(this.batchSize);

        const now = Date.now();
        if (now - this.lastCleanupAt >= this.cleanupIntervalMs) {
          this.lastCleanupAt = now;
          await this.cleanupPublishedEvents();
        }
      } catch (error) {
        console.error("Error processing outbox events:", error);
      } finally {
        this.scheduleNextPoll(intervalMs);
      }
    }, intervalMs);

    this.timer.unref?.();
  }

  notify(): void {
    if (!this.isRunning || this.mode !== "ondemand") {
      return;
    }

    if (this.isProcessing) {
      this.hasPendingNotification = true;
      return;
    }

    this.clearTimer();
    void this.drain(this.batchSize);
  }

  start(optionsOrIntervalMs?: number | OutboxRelayStartOptions): void {
    if (this.isRunning) return;

    if (typeof optionsOrIntervalMs === "number") {
      this.pollIntervalMs = optionsOrIntervalMs;
    } else if (optionsOrIntervalMs) {
      if (optionsOrIntervalMs.mode) {
        this.mode = optionsOrIntervalMs.mode;
      }
      if (optionsOrIntervalMs.pollIntervalMs) {
        this.pollIntervalMs = optionsOrIntervalMs.pollIntervalMs;
      }
    }

    this.isRunning = true;
    this.stopRequested = false;
    this.consecutiveInfraErrors = 0;

    if (this.mode === "polling") {
      this.scheduleNextPoll(this.pollIntervalMs);
      return;
    }

    void this.drain(this.batchSize, { checkScheduledRetries: true });
  }

  stop(): void {
    this.isRunning = false;
    this.stopRequested = true;
    this.hasPendingNotification = false;
    this.scheduledRetryAt = null;
    this.clearTimer();
  }

  async waitForIdle(): Promise<void> {
    if (this.activeCycle) {
      await this.activeCycle;
    }
  }
}

export const outboxRelay = new OutboxRelay();
