import { ListOrderConfirmedBySellerUseCase } from "#src/domain/payment/app/use-cases/list-order-confirmed-by-seller.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";

export function makeListOrderConfirmedBySellerUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const listOrderConfirmedBySellerUseCase = new ListOrderConfirmedBySellerUseCase(
    orderRepository
  );

  return listOrderConfirmedBySellerUseCase;
}
