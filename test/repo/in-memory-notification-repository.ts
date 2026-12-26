import type { NotificationsRepository } from '#src/domain/notification/app/repo/notification-repository.ts'
import { Notification } from '#src/domain/notification/enterprise/entities/notification.ts'
import { EventType } from '#src/domain/notification/enterprise/value-objects/event-type.ts'

export class InMemoryNotificationsRepository implements NotificationsRepository {
    public items: Notification[] = []

    async create(notification: Notification) {
        this.items.push(notification)
    }

    async findManyNewQuestionsNotifications(
        recipientId: string,
        eventType: EventType
    ) {
        return this.items.filter(
            (notification) =>
                notification.recipientId.toString() === recipientId &&
                notification.eventType.equals(eventType)
        )
    }

    async findMany(recipientId: string, options?: { eventType?: EventType }) {
        return this.items.filter(
            (notification) =>
                notification.recipientId.toString() === recipientId &&
                (!options?.eventType || notification.eventType.equals(options.eventType))
        )
    }
}