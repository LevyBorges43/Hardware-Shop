import { describe, it, beforeEach, vi, expect, type MockInstance } from 'vitest'
import { OnOrderCreated } from './on-order-created-event.ts'
import { InMemoryOrderRepository } from '#test/repo/in-memory-order-repository.ts'
import { InMemoryNotificationsRepository } from '#test/repo/in-memory-notification-repository.ts'
import { SendNotificationUseCase } from '../use-case/send-notification.ts'
import { makeOrder } from '#test/factories/make-order.ts'
import { makeOrderItem } from '#test/factories/make-order-item.ts'
import { waitFor } from '#test/utils/wait-for.ts'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { EventType } from '../../enterprise/value-objects/event-type.ts'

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
                    eventType: EventType.orderCreated,
                })
            )
        })
    })
})
