import { ListOrderHistoryUseCase } from "#src/domain/payment/app/use-cases/list-order-history.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";

export function makeListOrderHistoryUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const listOrderHistoryUseCase = new ListOrderHistoryUseCase(orderRepository);

  return listOrderHistoryUseCase;
}
