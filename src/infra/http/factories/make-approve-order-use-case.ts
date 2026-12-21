import { ApproveOrderUseCase } from "@/domain/payment/app/use-cases/approve-order";
import { PrismaOrderRepository } from "@/infra/db/repo/prisma-order-repository";
import { PrismaUsersRepository } from "@/infra/db/repo/prisma-users-repository";

export function makeApproveOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const approveOrderUseCase = new ApproveOrderUseCase(
    orderRepository,
    usersRepository,
  );

  return approveOrderUseCase;
}
