import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { Notification } from "#src/domain/notification/enterprise/entities/notification.ts";
import { EventType } from "#src/domain/notification/enterprise/value-objects/event-type.ts";
import { type Notification as PrismaNotification, EventType as PrismaEventType } from "#generated/prisma";

export class PrismaNotificationMapper {
  static toDomain(raw: PrismaNotification): Notification {
    return Notification.create(
      {
        recipientId: new UniqueEntityId(raw.recipientId),
        title: raw.title,
        content: raw.content,
        eventType: EventType.fromString(raw.eventType),
        createdAt: raw.createdAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrisma(notification: Notification): PrismaNotification {
    return {
      id: notification.id.toString(),
      recipientId: notification.recipientId.toString(),
      title: notification.title,
      content: notification.content,
      eventType: notification.eventType.value as PrismaEventType,
      createdAt: notification.createdAt,
    };
  }
}
