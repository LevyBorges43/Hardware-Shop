import { describe, beforeEach, it, expect } from 'vitest'
import { ListNewAnswerQuestionNotificationUseCase } from './list-new-answer-question-notification.ts'
import { EventType } from '../../enterprise/value-objects/event-type.ts'
import { InMemoryNotificationsRepository } from '#test/repo/in-memory-notification-repository.ts'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { makeNotification } from '#test/factories/make-notification.ts'

let inMemoryNotificationsRepository: InMemoryNotificationsRepository
let sut: ListNewAnswerQuestionNotificationUseCase

describe('List New Answer Questions Notifications', () => {
    beforeEach(() => {
        inMemoryNotificationsRepository = new InMemoryNotificationsRepository()
        sut = new ListNewAnswerQuestionNotificationUseCase(inMemoryNotificationsRepository)
    })

    it('should be able to list new  answer questions notifications', async () => {
        const recipientId = new UniqueEntityId('recipient-1')

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId,
                eventType: EventType.answerQuestionCreated,
            })
        )

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId,
                eventType: EventType.answerQuestionCreated,
            })
        )

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId: new UniqueEntityId('recipient-2'),
                eventType: EventType.answerQuestionCreated
            })
        )

        await inMemoryNotificationsRepository.create(
            makeNotification({
                recipientId,
                eventType: EventType.answerQuestionCreated,
            })
        )

        const result = await sut.execute({
            recipientId: 'recipient-1',
            eventType: EventType.answerQuestionCreated,
        })

        expect(result).toBeRight()
        expect(result.value?.notifications).toHaveLength(3)
        expect(result.value?.notifications).toEqual([
            expect.objectContaining({ recipientId }),
            expect.objectContaining({ recipientId }),
            expect.objectContaining({ recipientId })
        ])
    })

    it('should return an empty list if no notifications are found', async () => {
        const result = await sut.execute({
            recipientId: 'non-existent-recipient',
            eventType: EventType.answerQuestionCreated,
        })

        expect(result).toBeRight()
        expect(result.value?.notifications).toHaveLength(0)
    })
})
