import { DeleteProductFromCartUseCase } from "#src/domain/orders/app/use-cases/delete-product-from-cart.ts";
import { OrdersUsersRepositoryAdapter } from "#src/infra/adapters/orders-users-repository-adapter.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeDeleteProductFromCartUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const userGateway = new OrdersUsersRepositoryAdapter(usersRepository);
  const cartRepository = new PrismaCartRepository();

  return new DeleteProductFromCartUseCase(userGateway, cartRepository);
}
