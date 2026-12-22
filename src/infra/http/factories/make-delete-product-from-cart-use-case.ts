import { DeleteProductFromCartUseCase } from "#src/domain/marketplace/app/use-cases/delete-product-from-cart.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeDeleteProductFromCartUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const cartRepository = new PrismaCartRepository();

  return new DeleteProductFromCartUseCase(usersRepository, cartRepository);
}
