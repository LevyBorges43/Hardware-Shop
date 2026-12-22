import { DomainEvents } from "#src/core/events/domain-events.ts";
import type { EventHandler } from "#src/core/events/event-handler.ts";
import type { ProductRepository } from "#src/domain/marketplace/app/repo/product-repository.ts";
import { QuestionCreatedEvent } from "#src/domain/marketplace/enterprise/events/question-created-event.ts";
import { SendNotificationUseCase } from "../use-case/send-notification.ts";

export class OnQuestionCreated implements EventHandler {
    private productRepository: ProductRepository;
    private sendNotificationUseCase: SendNotificationUseCase;

    constructor(
        productRepository: ProductRepository,
        sendNotificationUseCase: SendNotificationUseCase
    ) {
      this.productRepository = productRepository;
      this.sendNotificationUseCase = sendNotificationUseCase;
        this.setupSubscriptions()
    }

    setupSubscriptions(): void {
        DomainEvents.register(
            this.sendNewQuestionNotification.bind(this),
            QuestionCreatedEvent.name
        )
    }

    private async sendNewQuestionNotification(event: QuestionCreatedEvent) {
        const product = await this.productRepository.findById(event.question.productId.toString())

        if (!product) return

        await this.sendNotificationUseCase.execute({
            recipientId: product.authorId.toString(),
            title: `Nova pergunta em ${product.name}`,
            content: event.question.content.substring(0, 40).concat('...'),
            eventType: "QUESTION_CREATED",
        })

        console.log(event.question)
    }

}