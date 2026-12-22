import { RejectOrderUseCase } from "#src/domain/payment/app/use-cases/reject-order.ts";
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
