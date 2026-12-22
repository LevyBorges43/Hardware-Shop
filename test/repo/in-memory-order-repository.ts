import type { OrderRepository } from '../../src/domain/payment/app/repo/order-repository.ts';
import { Order } from '../../src/domain/payment/enterprise/entities/order.ts';
import { DomainEvents } from '#src/core/events/domain-events.ts';
import { InMemoryProductsRepository } from './in-memory-product-repository.ts';

export class InMemoryOrderRepository implements OrderRepository {
    public items: Order[] = [];

    private productRepository?: InMemoryProductsRepository;

    constructor(productRepository?: InMemoryProductsRepository) {
      this.productRepository = productRepository;
    }

    async create(order: Order): Promise<void> {
        this.items.push(order);
        DomainEvents.dispatchEventsForAggregate(order.id);
    }

    async save(order: Order): Promise<void> {
        const index = this.items.findIndex((o) => o.id.equals(order.id));
        if (index >= 0) {
            this.items[index] = order;
        }
        DomainEvents.dispatchEventsForAggregate(order.id);
    }

    async findById(id: string): Promise<Order | null> {
        const order = this.items.find((o) => o.id.toString() === id);

        if (!order) {
            return null;
        }

        return order;
    }

    async findManyOrdersByClientId(clientId: string): Promise<Order[] | null> {
        const orders = this.items.filter((o) => o.items.find((item) => item.clientId.toString() === clientId))

        if (!orders) {
            return null;
        }

        return orders;
    }

    async findManyPendingOrdersByProductIds(productIds: string[]): Promise<Order[]> {
        return this.items.filter((order) =>
            order.status === 'PENDING' &&
            order.items.some((item) => productIds.includes(item.productId.toString()))
        );
    }

    async findManyConfirmedOrdersByProductIds(productIds: string[]): Promise<Order[]> {
        return this.items.filter((order) =>
            order.status === 'CONFIRMED' &&
            order.items.some((item) => productIds.includes(item.productId.toString()))
        );
    }

    async findManyConfirmedOrdersBySellerId(sellerId: string): Promise<Order[]> {
        return this.items.filter((order) =>
            order.status === 'CONFIRMED' &&
            order.sellerId.toString() === sellerId
        );
    }

    async findManyPendingOrdersBySellerId(sellerId: string): Promise<Order[]> {
        return this.items.filter((order) =>
            order.status === 'PENDING' &&
            order.sellerId.toString() === sellerId
        );
    }
}
