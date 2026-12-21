import { describe, it, expect, beforeEach } from 'vitest'
import { ApproveOrderUseCase } from './approve-order'
import { InMemoryOrderRepository } from '../../../../../test/repo/in-memory-order-repository'
import { InMemoryUsersRepository } from '../../../../../test/repo/in-memory-users-repository'
import { makeOrder } from '../../../../../test/factories/make-order'
import { makeOrderItem } from '../../../../../test/factories/make-order-item'
import { makeUser } from '../../../../../test/factories/makeUser'
import { Role } from '@/domain/marketplace/enterprise/value-objects/role'
import { ResourceNotFoundError } from '@/core/errors/resource-not-found-error'
import { UserNotAllowedError } from '@/core/errors/user-not-allowed-error'
import { ResourceDoesNotBelongError } from '@/core/errors/resource-does-not-belong-error'
import { OrderNotPendingError } from '@/core/errors/order-not-pending-error'

describe('Approve Order Use Case', () => {
    let orderRepository: InMemoryOrderRepository
    let usersRepository: InMemoryUsersRepository
    let sut: ApproveOrderUseCase

    beforeEach(() => {
        orderRepository = new InMemoryOrderRepository()
        usersRepository = new InMemoryUsersRepository()
        sut = new ApproveOrderUseCase(
            orderRepository,
            usersRepository,
        )
    })

    it('should be able to approve an order', async () => {
        const seller = await makeUser({
            role: Role.fromString('seller'),
        })
        await usersRepository.create(seller)

        const order = makeOrder({
            sellerId: seller.id,
            items: [makeOrderItem()],
        })
        orderRepository.items.push(order)

        expect(order.status).toBe('PENDING')

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: seller.id.toString(),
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
        const client = await makeUser({
            role: Role.fromString('client'),
        })
        await usersRepository.create(client)

        const order = makeOrder()
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: client.id.toString(),
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(UserNotAllowedError)
    })

    it('should not be able to approve a non-existing order', async () => {
        const seller = await makeUser({
            role: Role.fromString('seller'),
        })
        await usersRepository.create(seller)

        const result = await sut.execute({
            orderId: 'invalid-id',
            userId: seller.id.toString(),
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    })

    it('should not be able to approve an order belonging to another seller', async () => {
        const seller = await makeUser({
            role: Role.fromString('seller'),
        })
        await usersRepository.create(seller)

        const anotherSeller = await makeUser({
            role: Role.fromString('seller'),
            email: 'another-seller@gmail.com',
        })
        await usersRepository.create(anotherSeller)

        const order = makeOrder({
            sellerId: anotherSeller.id,
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: seller.id.toString(),
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(ResourceDoesNotBelongError)
    })

    it('should not be able to approve a canceled order', async () => {
        const seller = await makeUser({
            role: Role.fromString('seller'),
        })
        await usersRepository.create(seller)

        const order = makeOrder({
            sellerId: seller.id,
            status: 'CANCELED',
        })
        orderRepository.items.push(order)

        const result = await sut.execute({
            orderId: order.id.toString(),
            userId: seller.id.toString(),
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(OrderNotPendingError)
        expect(orderRepository.items[0].status).toBe('CANCELED')
    })
})
