import { GetUserProductCartUseCase } from "#src/domain/orders/app/use-cases/get-user-product-cart.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";

export function makeGetUserCartProduct(){
    const cartRepository = new PrismaCartRepository()
    const getUserCartProduct = new GetUserProductCartUseCase(cartRepository)

    return getUserCartProduct
}