import { beforeEach, describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { InMemoryCatalogUserGateway } from "#test/repo/in-memory-catalog-user-gateway.ts";
import { DeleteProductUseCase } from "./delete-product.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";

let inMemoryUserGateway: InMemoryCatalogUserGateway
let inMemoryProductsRepository: InMemoryProductsRepository
let sut: DeleteProductUseCase

describe('Delete Product Use Case', () => {
    beforeEach(() => {
        inMemoryUserGateway = new InMemoryCatalogUserGateway()
        inMemoryProductsRepository = new InMemoryProductsRepository()
        sut = new DeleteProductUseCase(inMemoryUserGateway, inMemoryProductsRepository)
    })

    it('should to be able to delete a product', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const product = makeProduct({
            authorId: new UniqueEntityId('seller-1'),
        })

        await inMemoryProductsRepository.create(product)

        const deleteProduct = await sut.execute({
            authorId: 'seller-1',
            productId: product.id.toString(),
        })

        expect(deleteProduct).toBeRight()
        expect(inMemoryProductsRepository.products).toHaveLength(0)
    })

    it('should not to be able to delete a product with invalid userId', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const product = makeProduct({})

        await inMemoryProductsRepository.create(product)

        const deleteProduct = await sut.execute({
            authorId: 'seller-1',
            productId: product.id.toString(),
        })

        expect(deleteProduct).toBeLeft()
    })
})

