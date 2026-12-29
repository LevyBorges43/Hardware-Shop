import { describe, it, expect, beforeEach } from 'vitest'
import { RejectOrderUseCase } from './reject-order.ts'
import { InMemoryOrderRepository } from '#test/repo/in-memory-order-repository.ts'
import { InMemoryOrdersUserGateway } from '#test/repo/in-memory-orders-user-gateway.ts'
import { makeOrder } from '#test/factories/make-order.ts'
import { makeOrderItem } from '#test/factories/make-order-item.ts'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { ResourceDoesNotBelongError } from '#src/core/errors/resource-does-not-belong-error.ts'
import { ResourceNotFoundError } from '#src/core/errors/resource-not-found-error.ts'
import { OrderNotPendingError } from '#src/core/errors/order-not-pending-error.ts'

describe('Reject Order Use Case', () => {
    let orderRepository: InMemoryOrderRepository
    let userGateway: InMemoryOrdersUserGateway
    let sut: RejectOrderUseCase

    beforeEach(() => {
        orderRepository = new InMemoryOrderRepository()
        userGateway = new InMemoryOrdersUserGateway()
        sut = new RejectOrderUseCase(orderRepository, userGateway)
    })

    it('should be able to reject an order as the client who placed it', async () => {
        userGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        const order = makeOrder({
            items: [makeOrderItem({ clientId: new UniqueEntityId('client-1') })],
        })
        orderRepository.items.push(order)

        expect(order.status).toBe('PENDING')

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'client-1',
        })

        expect(result.isRight()).toBe(true)
        if (result.isRight()) {
            expect(result.value.order.status).toBe('CANCELED')
            expect(orderRepository.items[0].status).toBe('CANCELED')
        }
    })

    it('should be able to reject an order as the seller who owns the order', async () => {
        userGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const order = makeOrder({
            sellerId: new UniqueEntityId('seller-1'),
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'seller-1',
        })

        expect(result.isRight()).toBe(true)
        if (result.isRight()) {
            expect(result.value.order.status).toBe('CANCELED')
        }
    })

    it('should not allow an unrelated user to reject another user order', async () => {
        userGateway.users.push(
            {
                id: 'owner-1',
                isSeller: false,
            },
            {
                id: 'attacker-1',
                isSeller: false,
            },
        )

        const order = makeOrder({
            items: [makeOrderItem({ clientId: new UniqueEntityId('owner-1') })],
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'attacker-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceDoesNotBelongError)
        expect(orderRepository.items[0].status).toBe('PENDING')
    })

    it('should not be able to reject a non-existing order', async () => {
        userGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        const result = await sut.execute({
            orderId: 'invalid-id',
            userId: 'client-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    })

    it('should not be able to reject a confirmed order', async () => {
        userGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        const order = makeOrder({
            items: [makeOrderItem({ clientId: new UniqueEntityId('client-1') })],
            status: 'CONFIRMED',
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'client-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(OrderNotPendingError)
        expect(orderRepository.items[0].status).toBe('CONFIRMED')
    })
})
