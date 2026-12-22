import { ApproveOrderUseCase } from "#src/domain/payment/app/use-cases/approve-order.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeApproveOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const approveOrderUseCase = new ApproveOrderUseCase(
    orderRepository,
    usersRepository,
  );

  return approveOrderUseCase;
}
