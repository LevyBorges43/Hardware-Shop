import { OrderRepository } from "../repo/order-repository";
import { Either, left, right } from "@/core/either";
import { Order } from "../../enterprise/entities/order";
import { UsersRepository } from "@/domain/marketplace/app/repo/users-repository";
import { ProductRepository } from "@/domain/marketplace/app/repo/product-repository";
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
        private productRepository: ProductRepository,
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

        if (order.items.length === 0) {
            return left(new ResourceDoesNotBelongError())
        }

        const isOrderClient = order.items.every(
            (item) => item.clientId.toString() === user.id.toString(),
        )

        if (!isOrderClient) {
            if (user.role.value !== 'Seller') {
                return left(new ResourceDoesNotBelongError())
            }

            for (const item of order.items) {
                const product = await this.productRepository.findById(
                    item.productId.toString(),
                )

                if (!product) {
                    return left(new ResourceNotFoundError())
                }

                if (product.authorId.toString() !== user.id.toString()) {
                    return left(new ResourceDoesNotBelongError())
                }
            }
        }

        if (order.status !== "PENDING") {
            return left(new OrderNotPendingError('Only pending orders can be canceled.'))
        }

        order.cancel()
        await this.orderRepository.save(order)

        return right({
            order
        })
    }
}
