import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ListSellerPoductsUseCase } from "./list-seller-products.ts";
import { InMemoryCatalogUserGateway } from "#test/repo/in-memory-catalog-user-gateway.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";

let inMemoryUserGateway: InMemoryCatalogUserGateway
let inMemoryProductsRepository: InMemoryProductsRepository
let sut: ListSellerPoductsUseCase

describe('List Seller Products Use Case', () => {
    beforeEach(() => {
        inMemoryUserGateway = new InMemoryCatalogUserGateway()
        inMemoryProductsRepository = new InMemoryProductsRepository()
        sut = new ListSellerPoductsUseCase(inMemoryUserGateway, inMemoryProductsRepository)
    })

    it('should be able to list seller products', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const product = makeProduct({
            authorId: new UniqueEntityId('seller-1')
        })

        await inMemoryProductsRepository.create(product)
        await inMemoryProductsRepository.create(product)
        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            userId: 'seller-1',
            page: 1
        })

        expect(result).toBeRight()
        if (result.isRight()) {
            expect(result.value.products).toHaveLength(3)
        }
    })

    it('should be able to list pagineted seller products', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const product = makeProduct({
            authorId: new UniqueEntityId('seller-1')
        })

        for (let i = 1; i <= 22; i++) {
            await inMemoryProductsRepository.create(product)
        }

        const result = await sut.execute({
            userId: 'seller-1',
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
        inMemoryUserGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        const result = await sut.execute({
            userId: 'client-1',
            page: 1
        })

        expect(result).toBeLeft()
        expect(result.value).toBeInstanceOf(UserNotAllowedError)
    })
})
