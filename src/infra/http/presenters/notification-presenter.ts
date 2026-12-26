import { Notification } from "#src/domain/notification/enterprise/entities/notification.ts";

export class NotificationPresenter {
  static toHTTP(notification: Notification) {
    return {
      id: notification.id.toString(),
      title: notification.title,
      content: notification.content,
      eventType: notification.eventType.value,
      createdAt: notification.createdAt.toISOString(),
    };
  }
}
