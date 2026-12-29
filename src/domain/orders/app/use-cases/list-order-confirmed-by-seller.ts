import { type Either, right } from "#src/core/either.ts";
import { Order } from "../../enterprise/entities/order.ts";
import type { OrderRepository } from "../repo/order-repository.ts";

interface ListOrderConfirmedBySellerUseCaseRequest {
    sellerId: string;
}

type ListOrderConfirmedBySellerUseCaseResponse = Either<null, {
    orders: Order[]
}>

export class ListOrderConfirmedBySellerUseCase {
    private orderRepository: OrderRepository;

    constructor(
        orderRepository: OrderRepository
    ) {
      this.orderRepository = orderRepository;
    }

    async execute({
        sellerId
    }: ListOrderConfirmedBySellerUseCaseRequest): Promise<ListOrderConfirmedBySellerUseCaseResponse> {
        const orders = await this.orderRepository.findManyConfirmedOrdersBySellerId(sellerId)

        return right({
            orders
        })
    }
}
