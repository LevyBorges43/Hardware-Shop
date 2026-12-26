import type { Either } from "#src/core/either.ts";
import { right } from "#src/core/either.ts";
import type { NotificationsRepository } from "../repo/notification-repository.ts";
import { Notification } from "../../enterprise/entities/notification.ts";
import { EventType } from "../../enterprise/value-objects/event-type.ts";

interface ListNewAnswerQuestionNotificationUseCaseRequest {
    recipientId: string;
    eventType: EventType
}

type ListNewAnswerQuestionNotificationUseCaseResponse = Either<null, {
    notifications: Notification[]
}>

export class ListNewAnswerQuestionNotificationUseCase {
    private notificationRepository: NotificationsRepository;

    constructor(
        notificationRepository: NotificationsRepository
    ) {
      this.notificationRepository = notificationRepository;
    }

    async execute({
        recipientId,

    }: ListNewAnswerQuestionNotificationUseCaseRequest): Promise<ListNewAnswerQuestionNotificationUseCaseResponse> {

        const notifications = await this.notificationRepository.findMany(
            recipientId,
            { eventType: EventType.answerQuestionCreated }
        )

        return right({ notifications })
    }
}