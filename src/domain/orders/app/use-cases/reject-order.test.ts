import { describe, it, expect, beforeEach } from 'vitest'
import { RejectOrderUseCase } from './reject-order.ts'
import { InMemoryOrderRepository } from '#test/repo/in-memory-order-repository.ts'
import { InMemoryOrdersUserGateway } from '#test/repo/in-memory-orders-user-gateway.ts'
import { InMemoryProductGateway } from '#test/repo/in-memory-product-gateway.ts'
import { makeOrder } from '#test/factories/make-order.ts'
import { makeOrderItem } from '#test/factories/make-order-item.ts'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { ResourceDoesNotBelongError } from '#src/core/errors/resource-does-not-belong-error.ts'
import { ResourceNotFoundError } from '#src/core/errors/resource-not-found-error.ts'
import { OrderNotPendingError } from '#src/core/errors/order-not-pending-error.ts'

describe('Reject Order Use Case', () => {
    let orderRepository: InMemoryOrderRepository
    let userGateway: InMemoryOrdersUserGateway
    let productGateway: InMemoryProductGateway
    let sut: RejectOrderUseCase

    beforeEach(() => {
        orderRepository = new InMemoryOrderRepository()
        userGateway = new InMemoryOrdersUserGateway()
        productGateway = new InMemoryProductGateway()
        sut = new RejectOrderUseCase(orderRepository, userGateway, productGateway)
    })

    it('should be able to reject an order as the client who placed it and restore product stock', async () => {
        userGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        productGateway.products.push(
            { id: 'product-1', sellerId: 'seller-1', name: 'Keyboard', price: 100, stock: 7 },
            { id: 'product-2', sellerId: 'seller-1', name: 'Mouse', price: 50, stock: 3 },
        )

        const order = makeOrder({
            items: [
                makeOrderItem({
                    clientId: new UniqueEntityId('client-1'),
                    productId: new UniqueEntityId('product-1'),
                    quantity: 3,
                }),
                makeOrderItem({
                    clientId: new UniqueEntityId('client-1'),
                    productId: new UniqueEntityId('product-2'),
                    quantity: 2,
                }),
            ],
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
        expect(productGateway.products[0].stock).toBe(10)
        expect(productGateway.products[1].stock).toBe(5)
    })

    it('should be able to reject an order as the seller who owns the order and restore product stock', async () => {
        userGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        productGateway.products.push({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'GPU',
            price: 1000,
            stock: 4,
        })

        const order = makeOrder({
            sellerId: new UniqueEntityId('seller-1'),
            items: [
                makeOrderItem({
                    productId: new UniqueEntityId('product-1'),
                    quantity: 2,
                }),
            ],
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
        expect(productGateway.products[0].stock).toBe(6)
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

        productGateway.products.push({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'Keyboard',
            price: 100,
            stock: 7,
        })

        const order = makeOrder({
            items: [
                makeOrderItem({
                    clientId: new UniqueEntityId('owner-1'),
                    productId: new UniqueEntityId('product-1'),
                    quantity: 3,
                }),
            ],
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: 'attacker-1',
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceDoesNotBelongError)
        expect(orderRepository.items[0].status).toBe('PENDING')
        expect(productGateway.products[0].stock).toBe(7)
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

        productGateway.products.push({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'Keyboard',
            price: 100,
            stock: 7,
        })

        const order = makeOrder({
            items: [
                makeOrderItem({
                    clientId: new UniqueEntityId('client-1'),
                    productId: new UniqueEntityId('product-1'),
                    quantity: 3,
                }),
            ],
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
        expect(productGateway.products[0].stock).toBe(7)
    })

    it('should not restore stock twice when concurrent reject requests race on the same order', async () => {
        userGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        productGateway.products.push({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'Keyboard',
            price: 100,
            stock: 7,
        })

        const order = makeOrder({
            items: [
                makeOrderItem({
                    clientId: new UniqueEntityId('client-1'),
                    productId: new UniqueEntityId('product-1'),
                    quantity: 3,
                }),
            ],
        })
        orderRepository.items.push(order)

        const [firstResult, secondResult] = await Promise.all([
            sut.execute({ orderId: order.id.toString(), userId: 'client-1' }),
            sut.execute({ orderId: order.id.toString(), userId: 'client-1' }),
        ])

        const results = [firstResult, secondResult]
        expect(results.filter((r) => r.isRight())).toHaveLength(1)
        expect(results.filter((r) => r.isLeft())).toHaveLength(1)
        expect(productGateway.products[0].stock).toBe(10)
    })
})
