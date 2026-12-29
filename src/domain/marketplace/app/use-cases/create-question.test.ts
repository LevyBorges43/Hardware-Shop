import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts"
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts"
import { CreateQuestionUseCase } from "./create-question.ts"
import { beforeEach, describe, it, expect } from "vitest"
import { makeUser } from "#test/factories/makeUser.ts"
import { Role } from "#src/domain/accounts/enterprise/value-objects/role.ts"
import { InMemoryUsersRepository } from "#test/repo/in-memory-users-repository.ts"
import { makeProduct } from "#test/factories/makeProduct.ts"
import { randomUUID } from "node:crypto"
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts"

let inMemoryUserRepository: InMemoryUsersRepository
let inMemoryCommentRepository: InMemoryQuestionRepository
let inMemoryProductsRepository: InMemoryProductsRepository
let sut: CreateQuestionUseCase

describe('Create Comment Use Case', () => {
    beforeEach(() => {
        inMemoryUserRepository = new InMemoryUsersRepository()
        inMemoryCommentRepository = new InMemoryQuestionRepository()
        inMemoryProductsRepository = new InMemoryProductsRepository()
        sut = new CreateQuestionUseCase(inMemoryCommentRepository, inMemoryProductsRepository)
    })

    it('should be able to create a question on a product', async () => {
        const seller = await makeUser({
            role: Role.fromString('seller')
        })
        const buyer = await makeUser({
            role: Role.fromString('client')
        })

        await inMemoryUserRepository.create(seller)
        await inMemoryUserRepository.create(buyer)

        const product = await makeProduct({
            authorId: seller.id
        })

        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            authorId: buyer.id.toString(),
            productId: product.id.toString(),
            content: 'Comentário teste'
        })

        expect(result).toBeRight()
    })

    it('should not be able to create a question on own product', async () => {
        const seller = await makeUser({
            role: Role.fromString('seller')
        })

        await inMemoryUserRepository.create(seller)

        const product = await makeProduct({
            authorId: seller.id
        })

        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            authorId: seller.id.toString(),
            productId: product.id.toString(),
            content: 'Comentário teste'
        })

        expect(result.isLeft()).toBe(true)
        expect(result.value).toBeInstanceOf(UserNotAllowedError)
        expect(inMemoryCommentRepository.items).toHaveLength(0)
    })


    it('should be able to create a question on a non-existent product', async () => {
        const user = await makeUser({
            role: Role.fromString('seller')
        })

        await inMemoryUserRepository.create(user)

        const product = await makeProduct({
            authorId: user.id
        })

        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            authorId: user.id.toString(),
            productId: randomUUID(),
            content: 'Comentário teste'
        })

        expect(result).toBeLeft
    })
})
