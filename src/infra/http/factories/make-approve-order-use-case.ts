import { ApproveOrderUseCase } from "#src/domain/orders/app/use-cases/approve-order.ts";
import { UsersRepositoryAdapter } from "#src/infra/adapters/users-repository-adapter.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeApproveOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const userGateway = new UsersRepositoryAdapter(usersRepository);
  const approveOrderUseCase = new ApproveOrderUseCase(
    orderRepository,
    userGateway,
  );

  return approveOrderUseCase;
}
