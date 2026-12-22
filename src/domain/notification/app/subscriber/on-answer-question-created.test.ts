import { describe, it, beforeEach, vi, expect, type MockInstance } from 'vitest'
import { OnAnswerQuestionCreated } from './on-answer-question-created.ts'
import { makeQuestion } from '#test/factories/makeQuestion.ts'
import { InMemoryQuestionRepository } from '#test/repo/in-memory-question-repository.ts'
import { InMemoryProductsRepository } from '#test/repo/in-memory-product-repository.ts'
import { SendNotificationUseCase } from '../use-case/send-notification.ts'
import { InMemoryNotificationsRepository } from '#test/repo/in-memory-notification-repository.ts'
import { makeAnswerQuestion } from '#test/factories/make-answer.ts'
import { InMemoryAnswerQuestionsRepository } from '#test/repo/in-memory-answer-questions-repository.ts'
import { waitFor } from '#test/utils/wait-for.ts'

let inMemoryQuestionRepository: InMemoryQuestionRepository
let inMemoryAnswerQuestionRepository: InMemoryAnswerQuestionsRepository
let inMemoryNotificationsRepository: InMemoryNotificationsRepository
let sendNotificationUseCase: SendNotificationUseCase

let sendNotificationSpy: MockInstance<any>

describe('On Question Created', () => {
    beforeEach(() => {
        inMemoryNotificationsRepository = new InMemoryNotificationsRepository()
        inMemoryAnswerQuestionRepository = new InMemoryAnswerQuestionsRepository()
        inMemoryQuestionRepository = new InMemoryQuestionRepository()
        sendNotificationUseCase = new SendNotificationUseCase(inMemoryNotificationsRepository)
        sendNotificationSpy = vi.spyOn(sendNotificationUseCase, 'execute')
        new OnAnswerQuestionCreated(inMemoryQuestionRepository, sendNotificationUseCase)
    })

    it('should send a notification when a question is created', async () => {
        const question = await makeQuestion()
        await inMemoryQuestionRepository.create(question)

        const answerQuestion = await makeAnswerQuestion({ questionId: question.id })
        await inMemoryAnswerQuestionRepository.save(answerQuestion)

        await waitFor(() => {
            expect(sendNotificationSpy).toHaveBeenCalled()
        })
    })
})