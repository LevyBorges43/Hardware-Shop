import type { CatalogProduct, ProductGateway } from "#src/domain/orders/app/gateways/product-gateway.ts";

export class InMemoryProductGateway implements ProductGateway {
    public products: CatalogProduct[] = [];

    async findById(productId: string): Promise<CatalogProduct | null> {
        const product = this.products.find((item) => item.id === productId);

        if (!product) {
            return null;
        }

        return product;
    }

    async decrementStock(productId: string, quantity: number): Promise<boolean> {
        const product = this.products.find((item) => item.id === productId);
        if (!product || product.stock < quantity) {
            return false;
        }

        product.stock -= quantity;
        return true;
    }

    async incrementStock(productId: string, quantity: number): Promise<void> {
        const product = this.products.find((item) => item.id === productId);
        if (product) {
            product.stock += quantity;
        }
    }
}
