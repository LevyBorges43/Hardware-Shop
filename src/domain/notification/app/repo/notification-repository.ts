import { Notification } from '#src/domain/notification/enterprise/entities/notification.ts'
import type { EventType } from '../events-types.ts'

export interface NotificationsRepository {
    create(notification: Notification): Promise<void>
    findMany(recipientId: string, options?: { eventType?: EventType }): Promise<Notification[]>
}