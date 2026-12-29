import { RejectOrderUseCase } from "#src/domain/orders/app/use-cases/reject-order.ts";
import { UsersRepositoryAdapter } from "#src/infra/adapters/users-repository-adapter.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeRejectOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const userGateway = new UsersRepositoryAdapter(usersRepository);
  const rejectOrderUseCase = new RejectOrderUseCase(
    orderRepository,
    userGateway,
  );

  return rejectOrderUseCase;
}
