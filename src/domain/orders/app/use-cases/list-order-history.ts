import type { Either } from "#src/core/either.ts";
import { Order } from "../../enterprise/entities/order.ts";
import type { OrderRepository } from "../repo/order-repository.ts";
import { right } from "#src/core/either.ts";

interface ListOrderHistoryUseCaseRequest {
    clientId: string;
}

type ListOrderHistoryUseCaseResponse = Either<null, {
    orders: Order[] | null
}>

export class ListOrderHistoryUseCase {
    private orderRepository: OrderRepository;

    constructor(
        orderRepository: OrderRepository
    ) {
      this.orderRepository = orderRepository;
    }

    async execute({
        clientId
    }: ListOrderHistoryUseCaseRequest): Promise<ListOrderHistoryUseCaseResponse> {

        const orders = await this.orderRepository.findManyOrdersByClientId(clientId)

        return right({ orders })

    }

}