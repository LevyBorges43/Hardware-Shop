import type { OrderRepository } from "../repo/order-repository.ts";
import { type Either, left, right } from "#src/core/either.ts";
import { Order } from "../../enterprise/entities/order.ts";
import type { UsersRepository } from "#src/domain/marketplace/app/repo/users-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { ResourceDoesNotBelongError } from "#src/core/errors/resource-does-not-belong-error.ts";
import { OrderNotPendingError } from "#src/core/errors/order-not-pending-error.ts";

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
    private orderRepository: OrderRepository;
    private usersRepository: UsersRepository;

    constructor(
        orderRepository: OrderRepository,
        usersRepository: UsersRepository,
    ) {
      this.orderRepository = orderRepository;
      this.usersRepository = usersRepository;
    }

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
