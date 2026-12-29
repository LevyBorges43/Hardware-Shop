import { ApproveOrderUseCase } from "#src/domain/orders/app/use-cases/approve-order.ts";
import { OrdersUsersRepositoryAdapter } from "#src/infra/adapters/orders-users-repository-adapter.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeApproveOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const userGateway = new OrdersUsersRepositoryAdapter(usersRepository);
  const approveOrderUseCase = new ApproveOrderUseCase(
    orderRepository,
    userGateway,
  );

  return approveOrderUseCase;
}
