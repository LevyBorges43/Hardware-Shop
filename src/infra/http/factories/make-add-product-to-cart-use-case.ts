import { AddProductToCartUseCase } from "#src/domain/marketplace/app/use-cases/add-prodcut-to-cart.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";

export function makeAddProductToCartUseCase(){
    const productRepository = new PrismaProductRepository()
    const cartRepository = new PrismaCartRepository()
    const  addProductToCartUseCase = new AddProductToCartUseCase(cartRepository, productRepository)

    return addProductToCartUseCase
}