import { OrderRepository } from "../repo/order-repository";
import { Either, left, right } from "@/core/either";
import { Order } from "../../enterprise/entities/order";
import { UsersRepository } from "@/domain/marketplace/app/repo/users-repository";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { UserNotAllowedError } from "@/core/errors/user-not-allowed-error";
import { ResourceDoesNotBelongError } from "@/core/errors/resource-does-not-belong-error";
import { OrderNotPendingError } from "@/core/errors/order-not-pending-error";

interface ApproveOrderUseCaseRequest {
    orderId: string;
    userId: string;
}

type ApproveOrderUseCaseResponse = Either<
    | ResourceNotFoundError
    | UserNotAllowedError
    | ResourceDoesNotBelongError
    | OrderNotPendingError,
    { order: Order }
>

export class ApproveOrderUseCase {
    constructor(
        private orderRepository: OrderRepository,
        private usersRepository: UsersRepository,
    ) {}

    async execute({
        orderId,
        userId,
    }: ApproveOrderUseCaseRequest): Promise<ApproveOrderUseCaseResponse> {
        const user = await this.usersRepository.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        if (!user.role.isSeller()) {
            return left(new UserNotAllowedError())
        }

        const order = await this.orderRepository.findById(orderId)

        if (!order) {
            return left(new ResourceNotFoundError())
        }

        if (!order.sellerId.equals(user.id)) {
            return left(new ResourceDoesNotBelongError())
        }

        if (!order.isPending()) {
            return left(new OrderNotPendingError('Only pending orders can be approved.'))
        }

        order.confirm()
        await this.orderRepository.save(order)

        return right({
            order
        })
    }
}
