import { DeleteProductUseCase } from "#src/domain/catalog/app/use-cases/delete-product.ts";
import { CatalogUsersRepositoryAdapter } from "#src/infra/adapters/catalog-users-repository-adapter.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeDeleteProductUseCase(){
    const usersRepository = new PrismaUsersRepository();
    const userGateway = new CatalogUsersRepositoryAdapter(usersRepository);
    const productRepository = new PrismaProductRepository();

    const deleteProductUseCase = new DeleteProductUseCase(userGateway, productRepository)
    return deleteProductUseCase
}