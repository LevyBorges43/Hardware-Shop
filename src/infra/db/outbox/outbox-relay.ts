import type { Outbox as PrismaOutbox } from "#generated/prisma";
import { DomainEvents } from "#src/core/events/domain-events.ts";
import { db } from "../libs/prisma.ts";
import { OutboxEventMapper } from "./outbox-event-mapper.ts";

export interface OutboxRelayOptions {
  maxAttempts?: number;
  retentionDays?: number;
  cleanupIntervalMs?: number;
}

const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_RETENTION_DAYS = 7;
const DEFAULT_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export class OutboxRelay {
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private isProcessing = false;
  private lastCleanupAt = 0;

  private readonly maxAttempts: number;
  private readonly retentionDays: number;
  private readonly cleanupIntervalMs: number;

  constructor(options: OutboxRelayOptions = {}) {
    this.maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    this.retentionDays = options.retentionDays ?? DEFAULT_RETENTION_DAYS;
    this.cleanupIntervalMs =
      options.cleanupIntervalMs ?? DEFAULT_CLEANUP_INTERVAL_MS;
  }

  async publishPendingEvents(batchSize = 20): Promise<number> {
    if (this.isProcessing) {
      return 0;
    }

    this.isProcessing = true;

    try {
      return await db.$transaction(async (tx) => {
        const pendingEvents = await tx.$queryRaw<PrismaOutbox[]>`
          SELECT *
          FROM "Outbox"
          WHERE "publishedAt" IS NULL
            AND "failedAt" IS NULL
          ORDER BY "createdAt" ASC
          LIMIT ${batchSize}
          FOR UPDATE SKIP LOCKED
        `;

        let publishedCount = 0;

        for (const rawOutbox of pendingEvents) {
          try {
            const domainEvent = OutboxEventMapper.toDomainEvent(rawOutbox);

            if (domainEvent) {
              await DomainEvents.dispatch(domainEvent);
            }

            await tx.outbox.update({
              where: {
                id: rawOutbox.id,
              },
              data: {
                publishedAt: new Date(),
                lastError: null,
              },
            });

            publishedCount++;
          } catch (error) {
            const nextAttempts = (rawOutbox.attempts ?? 0) + 1;
            const errorMessage =
              error instanceof Error ? error.message : String(error);

            await tx.outbox.update({
              where: {
                id: rawOutbox.id,
              },
              data: {
                attempts: nextAttempts,
                lastError: errorMessage,
                failedAt:
                  nextAttempts >= this.maxAttempts ? new Date() : null,
              },
            });

            console.error(
              `Error processing outbox event ${rawOutbox.id} (attempt ${nextAttempts}/${this.maxAttempts}):`,
              error
            );
          }
        }

        return publishedCount;
      });
    } finally {
      this.isProcessing = false;
    }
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

  private scheduleNext(intervalMs: number): void {
    if (!this.isRunning) return;

    this.timer = setTimeout(async () => {
      try {
        await this.publishPendingEvents();

        const now = Date.now();
        if (now - this.lastCleanupAt >= this.cleanupIntervalMs) {
          this.lastCleanupAt = now;
          await this.cleanupPublishedEvents();
        }
      } catch (error) {
        console.error("Error processing outbox events:", error);
      } finally {
        this.scheduleNext(intervalMs);
      }
    }, intervalMs);

    this.timer.unref?.();
  }

  start(intervalMs = 5000): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.scheduleNext(intervalMs);
  }

  stop(): void {
    this.isRunning = false;

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

export const outboxRelay = new OutboxRelay();
