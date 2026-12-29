import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts"
import { beforeEach, describe, it, expect } from "vitest"
import { InMemoryAnswerQuestionsRepository } from "#test/repo/in-memory-answer-questions-repository.ts"
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts"
import { UniqueEntityId } from "#src/core/unique-entity-id.ts"
import { makeProduct } from "#test/factories/makeProduct.ts"
import { makeQuestion } from "#test/factories/makeQuestion.ts"
import { makeAnswerQuestion } from "#test/factories/make-answer.ts"
import { DeleteAnswerQuestionUseCase } from "./delete-answer-question.ts"

let inMemoryProductsRepository: InMemoryProductsRepository
let inMemoryAnswerQuestionsRepository: InMemoryAnswerQuestionsRepository
let inMemoryQuestionRepository: InMemoryQuestionRepository
let sut: DeleteAnswerQuestionUseCase

describe(' Delete Answer Question Use Case', () => {
    beforeEach(() => {
        inMemoryProductsRepository = new InMemoryProductsRepository()
        inMemoryAnswerQuestionsRepository = new InMemoryAnswerQuestionsRepository()
        inMemoryQuestionRepository = new InMemoryQuestionRepository()
        sut = new DeleteAnswerQuestionUseCase(inMemoryAnswerQuestionsRepository)
    })

    it('should be able to delete a answer question.', async () => {
        const sellerId = new UniqueEntityId()
        const clientId = new UniqueEntityId()

        const product =  makeProduct({
            authorId: sellerId
        })

        await inMemoryProductsRepository.create(product)

        const question = await makeQuestion({
            productId: product.id,
            authorId: clientId,
            content: "What is the price on the promotion?"
        })

        await inMemoryQuestionRepository.create(question)

        const answerQuestion = await makeAnswerQuestion({
            authorId: sellerId,
            questionId: question.id,
            content: '$300'
        })

        await inMemoryAnswerQuestionsRepository.save(answerQuestion)

        const result = await sut.execute({
            authorId: sellerId.toString(),
            answerId: answerQuestion.id.toString()
        })

        expect(result).toBeRight()
        expect(inMemoryAnswerQuestionsRepository.answerQuestion).toHaveLength(0)
    })

    it('should not be able to delete a answer question if does not exist or not found.r.', async () => {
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

        const answerQuestion = await makeAnswerQuestion({
            authorId: sellerId,
            questionId: question.id,
            content: '$300'
        })

        await inMemoryAnswerQuestionsRepository.save(answerQuestion)

        const result = await sut.execute({
            authorId: sellerId.toString(),
            answerId: 'non-existing-answer-id'
        })

        expect(result).toBeLeft()
    })

    it('should not be able to delete a answer question if not is the author.', async () => {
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

        const answerQuestion = await makeAnswerQuestion({
            authorId: sellerId,
            questionId: question.id,
            content: '$300'
        })

        await inMemoryAnswerQuestionsRepository.save(answerQuestion)

        const result = await sut.execute({
            authorId: 'non-existing-author-id',
            answerId: answerQuestion.id.toString()
        })

        expect(result).toBeLeft()
    })


})
