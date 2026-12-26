import type { NotificationsRepository } from "#src/domain/notification/app/repo/notification-repository.ts";
import { Notification } from "#src/domain/notification/enterprise/entities/notification.ts";
import { EventType } from "#src/domain/notification/enterprise/value-objects/event-type.ts";
import { db } from "../libs/prisma.ts";
import { PrismaNotificationMapper } from "../mappers/prisma-notification-mapper.ts";

export class PrismaNotificationRepository implements NotificationsRepository {
  async create(notification: Notification): Promise<void> {
    const data = PrismaNotificationMapper.toPrisma(notification);

    await db.notification.create({
      data,
    });
  }

  async findMany(
    recipientId: string,
    options?: { eventType?: EventType }
  ): Promise<Notification[]> {
    const notifications = await db.notification.findMany({
      where: {
        recipientId,
        ...(options?.eventType ? { eventType: options.eventType.value } : {}),
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return notifications.map(PrismaNotificationMapper.toDomain);
  }
}
