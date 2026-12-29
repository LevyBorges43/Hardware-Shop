import { EditProductUseCase } from "#src/domain/catalog/app/use-cases/edit-product.ts";
import { CatalogUsersRepositoryAdapter } from "#src/infra/adapters/catalog-users-repository-adapter.ts";
import { PrismaProductAttachmentRepository } from "#src/infra/db/repo/prisma-product-attachment-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeEditProductUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const userGateway = new CatalogUsersRepositoryAdapter(usersRepository)
    const productAttachmentRepository = new PrismaProductAttachmentRepository()
    const productsRepository = new PrismaProductRepository()
    const editProductUseCase = new EditProductUseCase(userGateway, productAttachmentRepository, productsRepository)

    return editProductUseCase
}
