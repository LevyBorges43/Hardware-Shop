import { SearchProductUseCase } from "#src/domain/marketplace/app/use-cases/search-product.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";

export function makeSearchProductUseCase(){
    const productsRepository = new PrismaProductRepository()
    const searchProductUseCase = new SearchProductUseCase(productsRepository)

    return searchProductUseCase
}