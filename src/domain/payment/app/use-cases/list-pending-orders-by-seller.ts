import { Either, right } from "@/core/either";
import { Order } from "../../enterprise/entities/order";
import { OrderRepository } from "../repo/order-repository";

interface ListPendingOrdersBySellerUseCaseRequest {
    sellerId: string;
}

type ListPendingOrdersBySellerUseCaseResponse = Either<null, {
    orders: Order[]
}>

export class ListPendingOrdersBySellerUseCase {
    constructor(
        private orderRepository: OrderRepository
    ) { }

    async execute({
        sellerId
    }: ListPendingOrdersBySellerUseCaseRequest): Promise<ListPendingOrdersBySellerUseCaseResponse> {
        const orders = await this.orderRepository.findManyPendingOrdersBySellerId(sellerId)

        return right({ orders })
    }
}
