import { describe, it, beforeEach, vi, expect, MockInstance } from 'vitest'
import { OnOrderCreated } from './on-order-created-event'
import { InMemoryOrderRepository } from 'test/repo/in-memory-order-repository'
import { InMemoryNotificationsRepository } from 'test/repo/in-memory-notification-repository'
import { SendNotificationUseCase } from '../use-case/send-notification'
import { makeOrder } from 'test/factories/make-order'
import { makeOrderItem } from 'test/factories/make-order-item'
import { waitFor } from 'test/utils/wait-for'
import { UniqueEntityId } from '@/core/unique-entity-id'

let inMemoryOrderRepository: InMemoryOrderRepository
let inMemoryNotificationsRepository: InMemoryNotificationsRepository
let sendNotificationUseCase: SendNotificationUseCase

let sendNotificationSpy: MockInstance<any>

describe('On Order Created', () => {
    beforeEach(() => {
        inMemoryOrderRepository = new InMemoryOrderRepository()
        inMemoryNotificationsRepository = new InMemoryNotificationsRepository()
        sendNotificationUseCase = new SendNotificationUseCase(inMemoryNotificationsRepository)
        sendNotificationSpy = vi.spyOn(sendNotificationUseCase, 'execute')
        new OnOrderCreated(inMemoryOrderRepository, sendNotificationUseCase)
    })

    it('should send a notification to the order seller when an order is created', async () => {
        const sellerId = new UniqueEntityId('seller-1')
        const orderItem = makeOrderItem({ productName: 'RTX 4090' })
        const order = makeOrder({ sellerId, items: [orderItem] })

        await inMemoryOrderRepository.create(order)

        await waitFor(() => {
            expect(sendNotificationSpy).toHaveBeenCalledWith(
                expect.objectContaining({
                    recipientId: 'seller-1',
                    eventType: 'ORDER_CREATED',
                })
            )
        })
    })
})
