import type { EventHandler } from "#src/core/events/event-handler.ts";
import type { OrderRepository } from "#src/domain/payment/app/repo/order-repository.ts";
import { SendNotificationUseCase } from "../use-case/send-notification.ts";
import { DomainEvents } from "#src/core/events/domain-events.ts";
import { OrderCreatedEvent } from "#src/domain/payment/enterprise/events/order-created-event.ts";
import { EventType } from "../../enterprise/value-objects/event-type.ts";

export class OnOrderCreated implements EventHandler {
    private orderRepository: OrderRepository;
    private sendNotificationRepository: SendNotificationUseCase;

    constructor(
        orderRepository: OrderRepository,
        sendNotificationRepository: SendNotificationUseCase
    ) {
        this.orderRepository = orderRepository;
        this.sendNotificationRepository = sendNotificationRepository;
        this.setupSubscriptions();
    }

    setupSubscriptions(): void {
        DomainEvents.register(
            this.sendNewOrderNotification.bind(this),
            OrderCreatedEvent.name
        )
    }

    private async sendNewOrderNotification(event: OrderCreatedEvent) {
        const order = await this.orderRepository.findById(event.order.id.toString())

        if (!order) return

        await this.sendNotificationRepository.execute({
            recipientId: order.sellerId.toString(),
            title: 'New order',
            content: `You received a new order awaiting your approval, product: ${order.productName}`,
            eventType: EventType.orderCreated
        })
    }
}
