import { describe, it, expect, beforeEach } from 'vitest'
import { RejectOrderUseCase } from './reject-order.ts'
import { InMemoryOrderRepository } from '../../../../../test/repo/in-memory-order-repository.ts'
import { InMemoryUsersRepository } from '../../../../../test/repo/in-memory-users-repository.ts'
import { makeOrder } from '../../../../../test/factories/make-order.ts'
import { makeOrderItem } from '../../../../../test/factories/make-order-item.ts'
import { makeUser } from '../../../../../test/factories/makeUser.ts'
import { ResourceDoesNotBelongError } from '#src/core/errors/resource-does-not-belong-error.ts'
import { ResourceNotFoundError } from '#src/core/errors/resource-not-found-error.ts'
import { OrderNotPendingError } from '#src/core/errors/order-not-pending-error.ts'
import { Role } from '#src/domain/marketplace/enterprise/value-objects/role.ts'

describe('Reject Order Use Case', () => {
    let orderRepository: InMemoryOrderRepository
    let usersRepository: InMemoryUsersRepository
    let sut: RejectOrderUseCase

    beforeEach(() => {
        orderRepository = new InMemoryOrderRepository()
        usersRepository = new InMemoryUsersRepository()
        sut = new RejectOrderUseCase(orderRepository, usersRepository)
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

    it('should be able to reject an order as the seller who owns the order', async () => {
        const seller = await makeUser({ role: Role.fromString('seller') })
        await usersRepository.create(seller)

        const order = makeOrder({
            sellerId: seller.id,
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
