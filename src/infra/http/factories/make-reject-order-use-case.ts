import { RejectOrderUseCase } from "@/domain/payment/app/use-cases/reject-order";
import { PrismaOrderRepository } from "@/infra/db/repo/prisma-order-repository";
import { PrismaProductRepository } from "@/infra/db/repo/prisma-product-repository";
import { PrismaUsersRepository } from "@/infra/db/repo/prisma-users-repository";

export function makeRejectOrderUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const usersRepository = new PrismaUsersRepository();
  const productRepository = new PrismaProductRepository();
  const rejectOrderUseCase = new RejectOrderUseCase(
    orderRepository,
    usersRepository,
    productRepository,
  );

  return rejectOrderUseCase;
}
