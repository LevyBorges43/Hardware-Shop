import { describe, it, expect, beforeEach } from 'vitest'
import { RejectOrderUseCase } from './reject-order'
import { InMemoryOrderRepository } from '../../../../../test/repo/in-memory-order-repository'
import { InMemoryUsersRepository } from '../../../../../test/repo/in-memory-users-repository'
import { InMemoryProductsRepository } from '../../../../../test/repo/in-memory-product-repository'
import { makeOrder } from '../../../../../test/factories/make-order'
import { makeOrderItem } from '../../../../../test/factories/make-order-item'
import { makeUser } from '../../../../../test/factories/makeUser'
import { makeProduct } from '../../../../../test/factories/makeProduct'
import { ResourceDoesNotBelongError } from '@/core/errors/resource-does-not-belong-error'
import { ResourceNotFoundError } from '@/core/errors/resource-not-found-error'
import { OrderNotPendingError } from '@/core/errors/order-not-pending-error'
import { Role } from '@/domain/marketplace/enterprise/value-objects/role'

describe('Reject Order Use Case', () => {
    let orderRepository: InMemoryOrderRepository
    let usersRepository: InMemoryUsersRepository
    let productRepository: InMemoryProductsRepository
    let sut: RejectOrderUseCase

    beforeEach(() => {
        orderRepository = new InMemoryOrderRepository()
        usersRepository = new InMemoryUsersRepository()
        productRepository = new InMemoryProductsRepository()
        sut = new RejectOrderUseCase(orderRepository, usersRepository, productRepository)
    })

    it('should be able to reject an order as the client who placed it', async () => {
        const client = await makeUser()
        await usersRepository.create(client)

        const order = makeOrder({
            items: [makeOrderItem({ clientId: client.id })],
        })
        orderRepository.items.push(order)

        expect(order.status).toBe('PENDING')

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: client.id.toString(),
        })

        expect(result.isRight()).toBe(true)
        if (result.isRight()) {
            expect(result.value.order.status).toBe('CANCELED')
            expect(orderRepository.items[0].status).toBe('CANCELED')
        }
    })

    it('should be able to reject an order as the seller who owns the product', async () => {
        const seller = await makeUser({ role: Role.fromString('seller') })
        await usersRepository.create(seller)

        const product = makeProduct({ authorId: seller.id })
        await productRepository.create(product)

        const order = makeOrder({
            items: [makeOrderItem({ productId: product.id })],
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: seller.id.toString(),
        })

        expect(result.isRight()).toBe(true)
        if (result.isRight()) {
            expect(result.value.order.status).toBe('CANCELED')
        }
    })

    it('should not allow an unrelated user to reject another user order', async () => {
        const owner = await makeUser()
        const attacker = await makeUser()
        await usersRepository.create(owner)
        await usersRepository.create(attacker)

        const order = makeOrder({
            items: [makeOrderItem({ clientId: owner.id })],
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: attacker.id.toString(),
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceDoesNotBelongError)
        expect(orderRepository.items[0].status).toBe('PENDING')
    })

    it('should not be able to reject a non-existing order', async () => {
        const user = await makeUser()
        await usersRepository.create(user)

        const result = await sut.execute({
            orderId: 'invalid-id',
            userId: user.id.toString(),
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    })

    it('should not be able to reject a confirmed order', async () => {
        const client = await makeUser()
        await usersRepository.create(client)

        const order = makeOrder({
            items: [makeOrderItem({ clientId: client.id })],
            status: 'CONFIRMED',
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: client.id.toString(),
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(OrderNotPendingError)
        expect(orderRepository.items[0].status).toBe('CONFIRMED')
    })
})
