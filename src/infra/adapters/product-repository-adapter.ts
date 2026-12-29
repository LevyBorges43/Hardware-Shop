import type { ProductRepository } from "#src/domain/catalog/app/repo/product-repository.ts";
import type { CatalogProduct, ProductGateway } from "#src/domain/orders/app/gateways/product-gateway.ts";

export class ProductRepositoryAdapter implements ProductGateway {
    private productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
        this.productRepository = productRepository;
    }

    async findById(productId: string): Promise<CatalogProduct | null> {
        const product = await this.productRepository.findById(productId);

        if (!product) {
            return null;
        }

        return {
            id: product.id.toString(),
            sellerId: product.authorId.toString(),
            name: product.name,
            price: product.price,
            stock: product.stock,
        };
    }

    async decrementStock(productId: string, quantity: number): Promise<boolean> {
        return this.productRepository.decrementStock(productId, quantity);
    }

    async incrementStock(productId: string, quantity: number): Promise<void> {
        await this.productRepository.incrementStock(productId, quantity);
    }
}
