import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts"
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts"
import { CreateQuestionUseCase } from "./create-question.ts"
import { beforeEach, describe, it, expect } from "vitest"
import { UniqueEntityId } from "#src/core/unique-entity-id.ts"
import { makeProduct } from "#test/factories/makeProduct.ts"
import { randomUUID } from "node:crypto"
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts"

let inMemoryCommentRepository: InMemoryQuestionRepository
let inMemoryProductsRepository: InMemoryProductsRepository
let sut: CreateQuestionUseCase

describe('Create Comment Use Case', () => {
    beforeEach(() => {
        inMemoryCommentRepository = new InMemoryQuestionRepository()
        inMemoryProductsRepository = new InMemoryProductsRepository()
        sut = new CreateQuestionUseCase(inMemoryCommentRepository, inMemoryProductsRepository)
    })

    it('should be able to create a question on a product', async () => {
        const sellerId = new UniqueEntityId()
        const buyerId = new UniqueEntityId()

        const product = makeProduct({
            authorId: sellerId
        })

        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            authorId: buyerId.toString(),
            productId: product.id.toString(),
            content: 'Comentário teste'
        })

        expect(result).toBeRight()
    })

    it('should not be able to create a question on own product', async () => {
        const sellerId = new UniqueEntityId()

        const product = makeProduct({
            authorId: sellerId
        })

        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            authorId: sellerId.toString(),
            productId: product.id.toString(),
            content: 'Comentário teste'
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(UserNotAllowedError)
        expect(inMemoryCommentRepository.items).toHaveLength(0)
    })


    it('should be able to create a question on a non-existent product', async () => {
        const userId = new UniqueEntityId()

        const product = makeProduct({
            authorId: userId
        })

        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            authorId: userId.toString(),
            productId: randomUUID(),
            content: 'Comentário teste'
        })

        expect(result).toBeLeft
    })
})
