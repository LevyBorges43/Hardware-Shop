import { DeleteProductFromCartUseCase } from "#src/domain/orders/app/use-cases/delete-product-from-cart.ts";
import { UsersRepositoryAdapter } from "#src/infra/adapters/users-repository-adapter.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeDeleteProductFromCartUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const userGateway = new UsersRepositoryAdapter(usersRepository);
  const cartRepository = new PrismaCartRepository();

  return new DeleteProductFromCartUseCase(userGateway, cartRepository);
}
