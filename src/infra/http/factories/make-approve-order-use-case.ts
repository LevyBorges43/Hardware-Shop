import { ApproveOrderUseCase } from "@/domain/payment/app/use-cases/approve-order";
import { PrismaOrderRepository } from "@/infra/db/repo/prisma-order-repository";
import { PrismaProductRepository } from "@/infra/db/repo/prisma-product-repository";
import { PrismaUsersRepository } from "@/infra/db/repo/prisma-users-repository";

export function makeApproveOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const productRepository = new PrismaProductRepository();
  const approveOrderUseCase = new ApproveOrderUseCase(
    orderRepository,
    usersRepository,
    productRepository,
  );

  return approveOrderUseCase;
}
