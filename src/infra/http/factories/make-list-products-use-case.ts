import { ListProductsUseCase } from "#src/domain/marketplace/app/use-cases/list-products.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";

export function makeListProductsUseCase() {
  const productRepository = new PrismaProductRepository();

  const listProductsUseCase = new ListProductsUseCase(productRepository);

  return listProductsUseCase;
}
