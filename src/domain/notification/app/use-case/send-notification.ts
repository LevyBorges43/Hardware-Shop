import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { type Either, right } from '#src/core/either.ts'
import { Notification } from '../../enterprise/entities/notification.ts'
import { EventType } from '../../enterprise/value-objects/event-type.ts'
import type { NotificationsRepository } from '../repo/notification-repository.ts'

export interface SendNotificationUseCaseRequest {
    recipientId: string
    title: string
    content: string
    eventType: EventType
}

export type SendNotificationUseCaseResponse = Either<
    null,
    {
        notification: Notification
    }
>

export class SendNotificationUseCase {
    private notificationsRepository: NotificationsRepository;

    constructor(notificationsRepository: NotificationsRepository) {
      this.notificationsRepository = notificationsRepository;
    }

    async execute({
        recipientId,
        title,
        content,
        eventType,
    }: SendNotificationUseCaseRequest): Promise<SendNotificationUseCaseResponse> {
        const notification = Notification.create({
            recipientId: new UniqueEntityId(recipientId),
            title,
            content,
            eventType,
        })

        await this.notificationsRepository.create(notification)

        return right({
            notification,
        })
    }
}
