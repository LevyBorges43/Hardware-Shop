import type { DomainEvent } from "#src/core/events/domain-event.ts";
import { Order } from "../entities/order.ts";

export class OrderCreatedEvent implements DomainEvent {
    public ocurredAt: Date;
    public order: Order;

    constructor(order: Order) {
        this.order = order
        this.ocurredAt = new Date()
    }

    getAggregateId() {
        return this.order.id
    }
} 