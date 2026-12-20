import { Either, right } from "@/core/either";
import { Order } from "../../enterprise/entities/order";
import { OrderRepository } from "../repo/order-repository";

interface ListOrderConfirmedBySellerUseCaseRequest {
    sellerId: string;
}

type ListOrderConfirmedBySellerUseCaseResponse = Either<null, {
    orders: Order[]
}>

export class ListOrderConfirmedBySellerUseCase {
    constructor(
        private orderRepository: OrderRepository
    ) { }

    async execute({
        sellerId
    }: ListOrderConfirmedBySellerUseCaseRequest): Promise<ListOrderConfirmedBySellerUseCaseResponse> {
        const orders = await this.orderRepository.findManyConfirmedOrdersBySellerId(sellerId)

        return right({
            orders
        })
    }
}
