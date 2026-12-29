import { AddProductToCartUseCase } from "#src/domain/orders/app/use-cases/add-prodcut-to-cart.ts";
import { ProductRepositoryAdapter } from "#src/infra/adapters/product-repository-adapter.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";

export function makeAddProductToCartUseCase() {
    const productRepository = new PrismaProductRepository()
    const productGateway = new ProductRepositoryAdapter(productRepository)
    const cartRepository = new PrismaCartRepository()
    const addProductToCartUseCase = new AddProductToCartUseCase(cartRepository, productGateway)

    return addProductToCartUseCase
}