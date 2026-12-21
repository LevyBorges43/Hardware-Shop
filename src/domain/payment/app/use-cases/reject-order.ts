import { OrderRepository } from "../repo/order-repository";
import { Either, left, right } from "@/core/either";
import { Order } from "../../enterprise/entities/order";
import { UsersRepository } from "@/domain/marketplace/app/repo/users-repository";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { ResourceDoesNotBelongError } from "@/core/errors/resource-does-not-belong-error";
import { OrderNotPendingError } from "@/core/errors/order-not-pending-error";

interface RejectOrderUseCaseRequest {
    orderId: string;
    userId: string;
}

type RejectOrderUseCaseResponse = Either<
    | ResourceNotFoundError
    | ResourceDoesNotBelongError
    | OrderNotPendingError,
    { order: Order }
>

export class RejectOrderUseCase {
    constructor(
        private orderRepository: OrderRepository,
        private usersRepository: UsersRepository,
    ) {}

    async execute({
        orderId,
        userId,
    }: RejectOrderUseCaseRequest): Promise<RejectOrderUseCaseResponse> {
        const user = await this.usersRepository.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        const order = await this.orderRepository.findById(orderId)

        if (!order) {
            return left(new ResourceNotFoundError())
        }

        const isOrderClient =
            order.items.length > 0 &&
            order.items.every((item) => item.clientId.equals(user.id))

        const isOrderSeller =
            user.role.isSeller() && order.sellerId.equals(user.id)

        if (!isOrderClient && !isOrderSeller) {
            return left(new ResourceDoesNotBelongError())
        }

        if (!order.isPending()) {
            return left(new OrderNotPendingError('Only pending orders can be canceled.'))
        }

        order.cancel()
        await this.orderRepository.save(order)

        return right({
            order
        })
    }
}
