import type { EventHandler } from "#src/core/events/event-handler.ts";
import { SendNotificationUseCase } from "../use-case/send-notification.ts";
import { DomainEvents } from "#src/core/events/domain-events.ts";
import { AnswerQuestionsCreatedEvent } from "#src/domain/marketplace/enterprise/events/answer-question-created.ts";
import type { QuestionRepository } from "#src/domain/marketplace/app/repo/question-repository.ts";
import { EventType } from "../../enterprise/value-objects/event-type.ts";

export class OnAnswerQuestionCreated implements EventHandler {
    private questionsRepository: QuestionRepository;
    private sendNotificationUseCase: SendNotificationUseCase;

    constructor(
        questionsRepository: QuestionRepository,
        sendNotificationUseCase: SendNotificationUseCase
    ) {
        this.questionsRepository = questionsRepository;
        this.sendNotificationUseCase = sendNotificationUseCase;
        this.setupSubscriptions();
    }

    setupSubscriptions(): void {
        DomainEvents.register(
            this.sendAnswerQuestionNotification.bind(this),
            AnswerQuestionsCreatedEvent.name
        )
    }

    private async sendAnswerQuestionNotification(event: AnswerQuestionsCreatedEvent) {
        const question = await this.questionsRepository.findById(event.answerQuestion.questionId.toString())

        if (!question) return

        await this.sendNotificationUseCase.execute({
            recipientId: question.authorId.toString(),
            title: 'New answer to your question',
            content: event.answerQuestion.content.substring(0, 40).concat('...'),
            eventType: EventType.answerQuestionCreated,
        })

        console.log(event.answerQuestion)
    }

}