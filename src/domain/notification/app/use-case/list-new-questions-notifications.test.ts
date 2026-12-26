import { InMemoryNotificationsRepository } from '#test/repo/in-memory-notification-repository.ts'
import { makeNotification } from '#test/factories/make-notification.ts'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { ListNewQuestionsNotificationsUseCase } from './list-new-questions-notifications.ts'
import { EventType } from '../../enterprise/value-objects/event-type.ts'
import { describe, beforeEach, it, expect } from 'vitest'

let inMemoryNotificationsRepository: InMemoryNotificationsRepository
let sut: ListNewQuestionsNotificationsUseCase

describe('List New Questions Notifications', () => {
    beforeEach(() => {
        inMemoryNotificationsRepository = new InMemoryNotificationsRepository()
        sut = new ListNewQuestionsNotificationsUseCase(inMemoryNotificationsRepository)
    })

    it('should be able to list new questions notifications', async () => {
        const recipientId = new UniqueEntityId('recipient-1')

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId,
                eventType: EventType.questionCreated,
            })
        )

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId,
                eventType: EventType.questionCreated,
            })
        )

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId: new UniqueEntityId('recipient-2'),
                eventType: EventType.questionCreated
            })
        )

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId,
                eventType: EventType.questionCreated,
            })
        )

        const result = await sut.execute({
            recipientId: 'recipient-1',
            eventType: EventType.questionCreated,
        })

        expect(result).toBeRight()
        expect(result.value?.notifications).toHaveLength(3)
        expect(result.value?.notifications).toEqual([
            expect.objectContaining({ recipientId }),
            expect.objectContaining({ recipientId }),
            expect.objectContaining({ recipientId }),
        ])
    })

    it('should return an empty list if no notifications are found', async () => {
        const result = await sut.execute({
            recipientId: 'non-existent-recipient',
            eventType: EventType.questionCreated,
        })

        expect(result).toBeRight()
        expect(result.value?.notifications).toHaveLength(0)
    })
})
