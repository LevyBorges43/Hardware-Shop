import { EventHandler } from "@/core/events/event-handler";
import { OrderRepository } from "@/domain/payment/app/repo/order-repository";
import { SendNotificationUseCase } from "../use-case/send-notification";
import { DomainEvents } from "@/core/events/domain-events";
import { OrderCreatedEvent } from "@/domain/payment/enterprise/events/order-created-event";

export class OnOrderCreated implements EventHandler {
    constructor(
        private orderRepository: OrderRepository,
        private sendNotificationRepository: SendNotificationUseCase
    ) { this.setupSubscriptions() }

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
            title: 'Novo pedido',
            content: `Você teve um novo pedido que esta aguardando a sua aprovação, produto: ${order.productName}`,
            eventType: "ORDER_CREATED"
        })
    }
}
