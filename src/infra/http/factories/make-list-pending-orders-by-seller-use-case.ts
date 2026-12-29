import { ListPendingOrdersBySellerUseCase } from "#src/domain/orders/app/use-cases/list-pending-orders-by-seller.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";

export function makeListPendingOrdersBySellerUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const listPendingOrdersBySellerUseCase = new ListPendingOrdersBySellerUseCase(
    orderRepository
  );

  return listPendingOrdersBySellerUseCase;
}
