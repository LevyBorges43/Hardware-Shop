import { Notification, type NotificationProps } from "#src/domain/notification/enterprise/entities/notification.ts";
import { EventType } from "#src/domain/notification/enterprise/value-objects/event-type.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export function makeNotification(
    override: Partial<NotificationProps> = {},
    id?: UniqueEntityId
) {
    return Notification.create({
        recipientId: new UniqueEntityId(),
        title: 'Nova notificação',
        content: 'Conteúdo da notificação',
        eventType: EventType.questionCreated,
        ...override
    }, id)
}