import { UpdateCartItemQuantityUseCase } from "#src/domain/orders/app/use-cases/update-cart-item-quantity.ts";
import { ProductRepositoryAdapter } from "#src/infra/adapters/product-repository-adapter.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";

export function makeUpdateCartItemQuantityUseCase() {
  const productRepository = new PrismaProductRepository();
  const productGateway = new ProductRepositoryAdapter(productRepository);
  const cartRepository = new PrismaCartRepository();
  const updateCartItemQuantityUseCase = new UpdateCartItemQuantityUseCase(
    cartRepository,
    productGateway,
  );

  return updateCartItemQuantityUseCase;
}
