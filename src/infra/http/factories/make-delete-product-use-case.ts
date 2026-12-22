import { DeleteProductUseCase } from "#src/domain/marketplace/app/use-cases/delete-product.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeDeleteProductUseCase(){
    const usersRepository = new PrismaUsersRepository();
    const productRepository = new PrismaProductRepository();

    const deleteProductUseCase = new DeleteProductUseCase(usersRepository, productRepository)
    return deleteProductUseCase
}