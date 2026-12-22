import type { EventType } from "#src/domain/notification/app/events-types.ts"
import { Entity } from "#src/core/entity.ts"
import { UniqueEntityId } from "#src/core/unique-entity-id.ts"
import type { Optional } from "#src/core/types/optional.ts"

export interface NotificationProps {
    recipientId: UniqueEntityId
    content: string
    title: string
    eventType: EventType
    createdAt: Date
}

export class Notification extends Entity<NotificationProps> {
    get recipientId() {
        return this.props.recipientId
    }

    get content() {
        return this.props.content
    }

    get title() {
        return this.props.title
    }

    get eventType() {
        return this.props.eventType
    }

    get createdAt() {
        return this.props.createdAt
    }

    static create(props: Optional<NotificationProps, 'createdAt'>, id?: UniqueEntityId) {
        const notification = new Notification({
            ...props,
            createdAt: props.createdAt ?? new Date(),
        }, id)

        return notification
    }
}