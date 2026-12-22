import { describe, it, beforeEach, vi, expect, type MockInstance } from 'vitest'
import { OnQuestionCreated } from './on-question-created.ts'
import { makeQuestion } from '#test/factories/makeQuestion.ts'
import { InMemoryQuestionRepository } from '#test/repo/in-memory-question-repository.ts'
import { InMemoryProductsRepository } from '#test/repo/in-memory-product-repository.ts'
import { SendNotificationUseCase } from '../use-case/send-notification.ts'
import { InMemoryNotificationsRepository } from '#test/repo/in-memory-notification-repository.ts'
import { makeProduct } from '#test/factories/makeProduct.ts'
import { waitFor } from '#test/utils/wait-for.ts'

let inMemoryQuestionRepository: InMemoryQuestionRepository
let inMemoryProductRepository: InMemoryProductsRepository
let inMemoryNotificationsRepository: InMemoryNotificationsRepository
let sendNotificationUseCase: SendNotificationUseCase

let sendNotificationSpy: MockInstance<any>

describe('On Question Created', () => {
    beforeEach(() => {
        inMemoryNotificationsRepository = new InMemoryNotificationsRepository()
        inMemoryProductRepository = new InMemoryProductsRepository()
        inMemoryQuestionRepository = new InMemoryQuestionRepository()
        sendNotificationUseCase = new SendNotificationUseCase(inMemoryNotificationsRepository)
        sendNotificationSpy = vi.spyOn(sendNotificationUseCase, 'execute')
        new OnQuestionCreated(inMemoryProductRepository, sendNotificationUseCase)
    })

    it('should send a notification when a question is created', async () => {
        const product = await makeProduct()
        const question = await makeQuestion({ productId: product.id })

        inMemoryProductRepository.products.push(product)
        inMemoryQuestionRepository.create(question)

        await waitFor(() => {
            expect(sendNotificationSpy).toHaveBeenCalled()
        })
    })
})