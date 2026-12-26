import { Notification } from '#src/domain/notification/enterprise/entities/notification.ts'
import { EventType } from '#src/domain/notification/enterprise/value-objects/event-type.ts'
import type { NotificationsRepository } from '../repo/notification-repository.ts'
import { type Either, right } from '#src/core/either.ts'

interface ListNewQuestionsNotificationsUseCaseRequest {
    recipientId: string
    eventType: EventType
}

type ListNewQuestionsNotificationsUseCaseResponse = Either<null, {
    notifications: Notification[]
}>

export class ListNewQuestionsNotificationsUseCase {
    private notificationsRepository: NotificationsRepository;

    constructor(notificationsRepository: NotificationsRepository) {
      this.notificationsRepository = notificationsRepository;
    }

    async execute({ recipientId, eventType }: ListNewQuestionsNotificationsUseCaseRequest): Promise<ListNewQuestionsNotificationsUseCaseResponse> {
        const notifications = await this.notificationsRepository.findMany(
            recipientId,
            { eventType: eventType }
        );

        return right({
            notifications
        })
    }
}
