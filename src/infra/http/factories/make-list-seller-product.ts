import { ListSellerPoductsUseCase } from "#src/domain/catalog/app/use-cases/list-seller-products.ts";
import { CatalogUsersRepositoryAdapter } from "#src/infra/adapters/catalog-users-repository-adapter.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeListSellerProductUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const userGateway = new CatalogUsersRepositoryAdapter(usersRepository)
    const productRepository = new PrismaProductRepository()
    const listSellerProductUseCase = new ListSellerPoductsUseCase(userGateway, productRepository)

    return listSellerProductUseCase
}