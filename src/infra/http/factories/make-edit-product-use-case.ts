import { EditProductUseCase } from "#src/domain/marketplace/app/use-cases/edit-product.ts";
import { PrismaProductAttachmentRepository } from "#src/infra/db/repo/prisma-product-attachment-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeEditProductUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const productAttachmentRepository = new PrismaProductAttachmentRepository()
    const productsRepository = new PrismaProductRepository()
    const editProductUseCase = new EditProductUseCase(usersRepository,  productAttachmentRepository, productsRepository)

    return editProductUseCase
}
