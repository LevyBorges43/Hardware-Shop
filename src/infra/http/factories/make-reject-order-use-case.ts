import { RejectOrderUseCase } from "#src/domain/orders/app/use-cases/reject-order.ts";
import { OrdersUsersRepositoryAdapter } from "#src/infra/adapters/orders-users-repository-adapter.ts";
import { ProductRepositoryAdapter } from "#src/infra/adapters/product-repository-adapter.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeRejectOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const userGateway = new OrdersUsersRepositoryAdapter(usersRepository);
  const productRepository = new PrismaProductRepository();
  const productGateway = new ProductRepositoryAdapter(productRepository);
  const rejectOrderUseCase = new RejectOrderUseCase(
    orderRepository,
    userGateway,
    productGateway,
  );

  return rejectOrderUseCase;
}
