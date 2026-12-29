import { AggregateRoot } from "#src/core/entities/aggregate-root.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { OrderItem } from "./order-item.ts";
import { OrderCreatedEvent } from "../events/order-created-event.ts";

export interface OrderProps {
    sellerId: UniqueEntityId;
    items: OrderItem[];
    status?: 'PENDING' | 'CONFIRMED' | 'CANCELED';
    createdAt?: Date;
}

export class Order extends AggregateRoot<OrderProps> {
    get sellerId() {
        return this.props.sellerId
    }

    get items() {
        return this.props.items
    }

    get productId() {
        return this.props.items.map((item) => item.productId.toString())
    }

    get productName() {
        return this.props.items.map((item) => item.productName)
    }

    get totalValue() {
        return this.props.items.reduce((acc, item) => {
            return acc + (item.price * item.quantity)
        }, 0)
    }

    get status() {
        return this.props.status
    }

    get createdAt() {
        return this.props.createdAt
    }

    isPending() {
        return this.props.status === 'PENDING'
    }

    cancel() {
        this.props.status = 'CANCELED'
    }

    confirm() {
        this.props.status = 'CONFIRMED'
    }

    static create(props: OrderProps, id?: UniqueEntityId) {
        const order = new Order({
            ...props,
            status: props.status ?? 'PENDING',
            createdAt: props.createdAt ?? new Date(),
        }, id)

        const isNewOrder = !id

        if (isNewOrder) {
            order.addDomainEvent(new OrderCreatedEvent(order))
        }

        return order
    }

}
