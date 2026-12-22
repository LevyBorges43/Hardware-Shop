import type { OrderRepository } from "../repo/order-repository.ts";
import { type Either, left, right } from "#src/core/either.ts";
import { Order } from "../../enterprise/entities/order.ts";
import type { UsersRepository } from "#src/domain/marketplace/app/repo/users-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { ResourceDoesNotBelongError } from "#src/core/errors/resource-does-not-belong-error.ts";
import { OrderNotPendingError } from "#src/core/errors/order-not-pending-error.ts";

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
