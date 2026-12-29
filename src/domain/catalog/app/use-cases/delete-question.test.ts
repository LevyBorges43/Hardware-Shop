import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { makeQuestion } from "#test/factories/makeQuestion.ts";
import { DeleteQuestionUseCase } from "./delete-question.ts";
import { randomUUID } from "node:crypto";

let inMemoryProductsRepository: InMemoryProductsRepository
let inMemoryQuestionRepository: InMemoryQuestionRepository
let sut: DeleteQuestionUseCase

describe('Edit QuestionUse Case', () => {
    beforeEach(() => {
        inMemoryProductsRepository = new InMemoryProductsRepository()
        inMemoryQuestionRepository = new InMemoryQuestionRepository()
        sut = new DeleteQuestionUseCase(inMemoryQuestionRepository)
    })

    it('should be able to delete a question', async () => {
        const userId = new UniqueEntityId()

        const product = makeProduct({
            authorId: userId
        })

        await inMemoryProductsRepository.create(product)

        const question = await makeQuestion({
            authorId: userId,
            productId: product.id
        })

        await inMemoryQuestionRepository.create(question)

        const result = await sut.execute({
            authorId: userId.toString(),
            questionId: question.id.toString()
        })

        expect(result).toBeRight()
    })


    it('should be able to delete a question', async () => {
        const userId = new UniqueEntityId()

        const product = await makeProduct({
            authorId: userId
        })

        await inMemoryProductsRepository.create(product)

        const question = await makeQuestion({
            authorId: userId,
            productId: product.id
        })

        await inMemoryQuestionRepository.create(question)

        const result = await sut.execute({
            authorId: userId.toString(),
            questionId: question.id.toString()
        })

        expect(result).toBeRight()
    })
    it('should not be able to delete a question with wrong id.', async () => {
        const userId = new UniqueEntityId()

        const product = await makeProduct({
            authorId: userId
        })

        await inMemoryProductsRepository.create(product)

        const question = await makeQuestion({
            authorId: userId,
            productId: product.id
        })

        await inMemoryQuestionRepository.create(question)

        const result = await sut.execute({
            authorId: randomUUID(),
            questionId: question.id.toString()
        })

        expect(result).toBeLeft()
    })
})
