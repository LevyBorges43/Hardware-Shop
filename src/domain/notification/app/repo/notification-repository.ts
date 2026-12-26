import { Notification } from '#src/domain/notification/enterprise/entities/notification.ts'
import { EventType } from '#src/domain/notification/enterprise/value-objects/event-type.ts'

export interface NotificationsRepository {
    create(notification: Notification): Promise<void>
    findMany(recipientId: string, options?: { eventType?: EventType }): Promise<Notification[]>
}