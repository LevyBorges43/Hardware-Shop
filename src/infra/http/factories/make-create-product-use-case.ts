import { CreateProductUseCase } from "#src/domain/marketplace/app/use-cases/create-product.ts"
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts"
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts"

export function makeCreateProductUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const productRepository = new PrismaProductRepository()

    const createProductUseCase = new CreateProductUseCase(usersRepository,productRepository)
    return createProductUseCase
}
