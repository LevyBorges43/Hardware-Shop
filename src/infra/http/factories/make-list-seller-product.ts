import { ListSellerPoductsUseCase } from "#src/domain/marketplace/app/use-cases/list-seller-products.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeListSellerProductUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const productRepository = new PrismaProductRepository()
    const listSellerProductUseCase = new ListSellerPoductsUseCase(usersRepository, productRepository)

    return listSellerProductUseCase
}