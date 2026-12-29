import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { EditQuestionUseCase } from "./edit-question.ts";
import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { makeQuestion } from "#test/factories/makeQuestion.ts";
import { randomUUID } from "node:crypto";

let inMemoryProductsRepository: InMemoryProductsRepository
let inMemoryQuestionRepository: InMemoryQuestionRepository
let sut: EditQuestionUseCase

describe('Edit QuestionUse Case', () => {
    beforeEach(() => {
        inMemoryProductsRepository = new InMemoryProductsRepository()
        inMemoryQuestionRepository = new InMemoryQuestionRepository()
        sut = new EditQuestionUseCase(inMemoryQuestionRepository)
    })

    it('should be able to edit an question.', async () => {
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
            questionId: question.id.toString(),
            content: 'Comentário teste'
        })

        expect(result).toBeRight()
    })

    it('should not be able to edit an question with wrong id.', async () => {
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
            authorId: randomUUID(),
            questionId: question.id.toString(),
            content: 'Comentário teste'
        })

        expect(result).toBeLeft()
    })

})
