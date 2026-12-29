import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts"
import { beforeEach, describe, it, expect } from "vitest"
import { CreateAnswerQuestionUseCase } from "./create-answer-question.ts"
import { InMemoryAnswerQuestionsRepository } from "#test/repo/in-memory-answer-questions-repository.ts"
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts"
import { UniqueEntityId } from "#src/core/unique-entity-id.ts"
import { makeProduct } from "#test/factories/makeProduct.ts"
import { makeQuestion } from "#test/factories/makeQuestion.ts"

let inMemoryProductsRepository: InMemoryProductsRepository
let inMemoryAnswerQuestionsRepository: InMemoryAnswerQuestionsRepository
let inMemoryQuestionRepository: InMemoryQuestionRepository
let sut: CreateAnswerQuestionUseCase

describe('Answer Question Use Case', () => {
    beforeEach(() => {
        inMemoryProductsRepository = new InMemoryProductsRepository()
        inMemoryAnswerQuestionsRepository = new InMemoryAnswerQuestionsRepository()
        inMemoryQuestionRepository = new InMemoryQuestionRepository()
        sut = new CreateAnswerQuestionUseCase(inMemoryProductsRepository, inMemoryQuestionRepository, inMemoryAnswerQuestionsRepository)
    })

    it('should be able to create an answer to a question', async () => {
        const sellerId = new UniqueEntityId()
        const clientId = new UniqueEntityId()

        const product = makeProduct({
            authorId: sellerId
        })

        await inMemoryProductsRepository.create(product)

        const question = await makeQuestion({
            productId: product.id,
            authorId: clientId,
            content: "What is the price on the promotion?"
        })

        await inMemoryQuestionRepository.create(question)

        const result = await sut.execute({
            authorId: sellerId.toString(),
            productId: product.id.toString(),
            questionId: question.id.toString(),
            content: "The price is R$ 1300,00"
        })

        expect(result).toBeRight()
        expect(inMemoryAnswerQuestionsRepository.answerQuestion[0].content).toEqual("The price is R$ 1300,00")
    })

    it('should not be able to create an answer to a question if product does not exist', async () => {
        const sellerId = new UniqueEntityId()
        const clientId = new UniqueEntityId()

        const question = await makeQuestion({
            authorId: clientId,
            content: "What is the price on the promotion?"
        })

        await inMemoryQuestionRepository.create(question)

        const result = await sut.execute({
            authorId: sellerId.toString(),
            productId: 'non-existing-product-id',
            questionId: question.id.toString(),
            content: "The price is R$ 1300,00"
        })

        expect(result).toBeLeft()
    })

    it('should not be able to create an answer to a question if question does not exist', async () => {
        const sellerId = new UniqueEntityId()

        const product = makeProduct({
            authorId: sellerId
        })

        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            authorId: sellerId.toString(),
            productId: product.id.toString(),
            questionId: 'non-existing-question-id',
            content: "The price is R$ 1300,00"
        })

        expect(result).toBeLeft()
    })

    it('should not be able to create an answer to a question if question does not belong to product', async () => {
        const sellerId = new UniqueEntityId()
        const clientId = new UniqueEntityId()

        const product =  makeProduct({
            authorId: sellerId
        })

        const otherProduct =  makeProduct({
            authorId: sellerId
        })

        await inMemoryProductsRepository.create(product)
        await inMemoryProductsRepository.create(otherProduct)

        const question = await makeQuestion({
            productId: otherProduct.id,
            authorId: clientId,
            content: "What is the price on the promotion?"
        })

        await inMemoryQuestionRepository.create(question)

        const result = await sut.execute({
            authorId: sellerId.toString(),
            productId: product.id.toString(),
            questionId: question.id.toString(),
            content: "The price is R$ 1300,00"
        })

        expect(result).toBeLeft()
    })
})
