import { ListSellerPoductsUseCase } from "@/domain/marketplace/app/use-cases/list-seller-products";
import { PrismaProductRepository } from "@/infra/db/repo/prisma-product-repository";
import { PrismaUsersRepository } from "@/infra/db/repo/prisma-users-repository";

export function makeListSellerProductUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const productRepository = new PrismaProductRepository()
    const listSellerProductUseCase = new ListSellerPoductsUseCase(usersRepository, productRepository)

    return listSellerProductUseCase
}