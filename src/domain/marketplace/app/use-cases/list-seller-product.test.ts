import { InMemoryProductsRepository } from "test/repo/in-memory-product-repository";
import { Role } from "../../enterprise/value-objects/role";
import { beforeEach, describe, expect, it } from "vitest";
import { ListSellerPoductsUseCase } from "./list-seller-products";
import { makeUser } from "test/factories/makeUser";
import { InMemoryUsersRepository } from "test/repo/in-memory-users-repository";
import { makeProduct } from "test/factories/makeProduct";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { UserNotAllowedError } from "@/core/errors/user-not-allowed-error";

let inMemoryUsersRepository: InMemoryUsersRepository
let inMemoryProductsRepository: InMemoryProductsRepository
let sut: ListSellerPoductsUseCase

describe('List Seller Products Use Case', () => {
    beforeEach(() => {
        inMemoryUsersRepository = new InMemoryUsersRepository()
        inMemoryProductsRepository = new InMemoryProductsRepository()
        sut = new ListSellerPoductsUseCase(inMemoryUsersRepository, inMemoryProductsRepository)
    })

    it('should be able to list seller products', async () => {
        const user = await makeUser({
            role: Role.fromString('seller')
        })
        await inMemoryUsersRepository.create(user)

        const product = makeProduct({
            authorId: user.id
        })

        await inMemoryProductsRepository.create(product)
        await inMemoryProductsRepository.create(product)
        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            userId: user.id.toString(),
            page: 1
        })

        expect(result).toBeRight()
        if (result.isRight()) {
            expect(result.value.products).toHaveLength(3)
        }
    })

    it('should be able to list pagineted seller products', async () => {
        const user = await makeUser({
            role: Role.fromString('seller')
        })

        await inMemoryUsersRepository.create(user)

        const product = makeProduct({
            authorId: user.id
        })

        for (let i = 1; i <= 22; i++) {
            await inMemoryProductsRepository.create(product)
        }

        const result = await sut.execute({
            userId: user.id.toString(),
            page: 2
        })

        expect(result.isRight()).toBe(true)
        if (result.isRight()) {
            expect(result.value.products).toHaveLength(2)
        }
    })

    it('should not be able to list products if user does not exist', async () => {
        const result = await sut.execute({
            userId: 'non-existent-user',
            page: 1
        })

        expect(result).toBeLeft()
        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    })

    it('should not be able to list products if user is not a seller', async () => {
        const user = await makeUser({
            role: Role.fromString('client')
        })

        await inMemoryUsersRepository.create(user)

        const result = await sut.execute({
            userId: user.id.toString(),
            page: 1
        })

        expect(result).toBeLeft()
        expect(result.value).toBeInstanceOf(UserNotAllowedError)
    })
})
