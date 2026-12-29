import { beforeEach, describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { ProductRepositoryAdapter } from "./product-repository-adapter.ts";

let inMemoryProductRepository: InMemoryProductsRepository;
let sut: ProductRepositoryAdapter;

describe('Product Repository Adapter', () => {
    beforeEach(() => {
        inMemoryProductRepository = new InMemoryProductsRepository();
        sut = new ProductRepositoryAdapter(inMemoryProductRepository);
    });

    it('should adapt a catalog product into a CatalogProduct DTO', async () => {
        const product = makeProduct(
            {
                name: 'RTX 4070',
                price: 3500,
                stock: 5,
                authorId: new UniqueEntityId('seller-1'),
            },
            new UniqueEntityId('product-1'),
        );

        inMemoryProductRepository.products.push(product);

        const result = await sut.findById('product-1');

        expect(result).toEqual({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'RTX 4070',
            price: 3500,
            stock: 5,
        });
    });

    it('should return null when product does not exist', async () => {
        const result = await sut.findById('non-existent-id');

        expect(result).toBeNull();
    });

    it('should delegate stock decrement and increment to product repository', async () => {
        const product = makeProduct(
            { stock: 5 },
            new UniqueEntityId('product-1'),
        );
        inMemoryProductRepository.products.push(product);

        const decremented = await sut.decrementStock('product-1', 3);
        expect(decremented).toBe(true);
        expect(product.stock).toBe(2);

        const failedDecrement = await sut.decrementStock('product-1', 5);
        expect(failedDecrement).toBe(false);
        expect(product.stock).toBe(2);

        await sut.incrementStock('product-1', 3);
        expect(product.stock).toBe(5);
    });
});
