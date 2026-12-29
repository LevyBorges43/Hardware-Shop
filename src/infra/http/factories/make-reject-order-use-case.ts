import { RejectOrderUseCase } from "#src/domain/orders/app/use-cases/reject-order.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeRejectOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const rejectOrderUseCase = new RejectOrderUseCase(
    orderRepository,
    usersRepository,
  );

  return rejectOrderUseCase;
}
