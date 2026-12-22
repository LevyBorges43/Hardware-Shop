import { type Either, right } from "#src/core/either.ts";
import { Order } from "../../enterprise/entities/order.ts";
import type { OrderRepository } from "../repo/order-repository.ts";

interface ListPendingOrdersBySellerUseCaseRequest {
    sellerId: string;
}

type ListPendingOrdersBySellerUseCaseResponse = Either<null, {
    orders: Order[]
}>

export class ListPendingOrdersBySellerUseCase {
    private orderRepository: OrderRepository;

    constructor(
        orderRepository: OrderRepository
    ) {
      this.orderRepository = orderRepository;
    }

    async execute({
        sellerId
    }: ListPendingOrdersBySellerUseCaseRequest): Promise<ListPendingOrdersBySellerUseCaseResponse> {
        const orders = await this.orderRepository.findManyPendingOrdersBySellerId(sellerId)

        return right({ orders })
    }
}
