import { describe, it, expect, beforeEach } from 'vitest'
import { ApproveOrderUseCase } from './approve-order.ts'
import { InMemoryOrderRepository } from '#test/repo/in-memory-order-repository.ts'
import { InMemoryOrdersUserGateway } from '#test/repo/in-memory-orders-user-gateway.ts'
import { makeOrder } from '#test/factories/make-order.ts'
import { makeOrderItem } from '#test/factories/make-order-item.ts'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { ResourceNotFoundError } from '#src/core/errors/resource-not-found-error.ts'
import { UserNotAllowedError } from '#src/core/errors/user-not-allowed-error.ts'
import { ResourceDoesNotBelongError } from '#src/core/errors/resource-does-not-belong-error.ts'
import { OrderNotPendingError } from '#src/core/errors/order-not-pending-error.ts'

describe('Approve Order Use Case', () => {
    let orderRepository: InMemoryOrderRepository
    let userGateway: InMemoryOrdersUserGateway
    let sut: ApproveOrderUseCase

    beforeEach(() => {
        orderRepository = new InMemoryOrderRepository()
        userGateway = new InMemoryOrdersUserGateway()
        sut = new ApproveOrderUseCase(
            orderRepository,
            userGateway,
        )
    })

    it('should be able to approve an order', async () => {
        userGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const order = makeOrder({
            sellerId: new UniqueEntityId('seller-1'),
            items: [makeOrderItem()],
        })
        orderRepository.items.push(order)

        expect(order.status).toBe('PENDING')

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'seller-1',
        })

        expect(result.isRight()).toBe(true)
        if (result.isRight()) {
            expect(result.value.order.status).toBe('CONFIRMED')
            expect(orderRepository.items[0].status).toBe('CONFIRMED')
        }
    })

    it('should not be able to approve an order if user does not exist', async () => {
        const order = makeOrder()
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'non-existing-user',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    })

    it('should not be able to approve an order if user is not a seller', async () => {
        userGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        const order = makeOrder()
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'client-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(UserNotAllowedError)
    })

    it('should not be able to approve a non-existing order', async () => {
        userGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const result = await sut.execute({
            orderId: 'invalid-id',
            userId: 'seller-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    })

    it('should not be able to approve an order belonging to another seller', async () => {
        userGateway.users.push(
            {
                id: 'seller-1',
                isSeller: true,
            },
            {
                id: 'seller-2',
                isSeller: true,
            },
        )

        const order = makeOrder({
            sellerId: new UniqueEntityId('seller-2'),
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'seller-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceDoesNotBelongError)
    })

    it('should not be able to approve a canceled order', async () => {
        userGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const order = makeOrder({
            sellerId: new UniqueEntityId('seller-1'),
            status: 'CANCELED',
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'seller-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(OrderNotPendingError)
        expect(orderRepository.items[0].status).toBe('CANCELED')
    })
})
