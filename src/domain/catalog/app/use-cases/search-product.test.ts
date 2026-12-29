import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { SearchProductUseCase } from "./search-product.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";

let inMemoryProductsRepository: InMemoryProductsRepository
let sut: SearchProductUseCase

describe('List Products Use Case', () => {
    beforeEach(() => {
        inMemoryProductsRepository = new InMemoryProductsRepository()
        sut = new SearchProductUseCase(inMemoryProductsRepository)
    })

    it('should be able to search for products', async () => {
        const product = makeProduct({ authorId: new UniqueEntityId(), name: 'Product 1' })
        await inMemoryProductsRepository.create(product)

        const result = await sut.execute({
            query: 'Product 1'
        })

        expect(result).toBeRight()
        expect(result.value?.product).toHaveLength(1)
    })

})
