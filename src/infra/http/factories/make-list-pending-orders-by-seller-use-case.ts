import { ListPendingOrdersBySellerUseCase } from "@/domain/payment/app/use-cases/list-pending-orders-by-seller";
import { PrismaOrderRepository } from "@/infra/db/repo/prisma-order-repository";

export function makeListPendingOrdersBySellerUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const listPendingOrdersBySellerUseCase = new ListPendingOrdersBySellerUseCase(
    orderRepository
  );

  return listPendingOrdersBySellerUseCase;
}
