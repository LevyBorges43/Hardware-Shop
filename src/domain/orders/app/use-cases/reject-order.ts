import type { OrderRepository } from "../repo/order-repository.ts";
import { type Either, left, right } from "#src/core/either.ts";
import { Order } from "../../enterprise/entities/order.ts";
import type { UserGateway } from "../gateways/user-gateway.ts";
import type { ProductGateway } from "../gateways/product-gateway.ts";
import { StockReservationService } from "../services/stock-reservation-service.ts";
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
    private userGateway: UserGateway;
    private stockReservation: StockReservationService;

    constructor(
        orderRepository: OrderRepository,
        userGateway: UserGateway,
        productGateway: ProductGateway,
        stockReservation?: StockReservationService,
    ) {
      this.orderRepository = orderRepository;
      this.userGateway = userGateway;
      this.stockReservation =
        stockReservation ?? new StockReservationService(productGateway);
    }

    async execute({
        orderId,
        userId,
    }: RejectOrderUseCaseRequest): Promise<RejectOrderUseCaseResponse> {
        const user = await this.userGateway.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        const order = await this.orderRepository.findById(orderId)

        if (!order) {
            return left(new ResourceNotFoundError())
        }

        const isOrderClient =
            order.items.length > 0 &&
            order.items.every((item) => item.clientId.toString() === user.id)

        const isOrderSeller =
            user.isSeller && order.sellerId.toString() === user.id

        if (!isOrderClient && !isOrderSeller) {
            return left(new ResourceDoesNotBelongError())
        }

        if (!order.isPending()) {
            return left(new OrderNotPendingError('Only pending orders can be canceled.'))
        }

        const canceled = await this.orderRepository.cancelIfPending(order.id.toString())

        if (!canceled) {
            return left(new OrderNotPendingError('Only pending orders can be canceled.'))
        }

        order.cancel()

        await this.stockReservation.release(
            order.items.map((item) => ({
                productId: item.productId.toString(),
                quantity: item.quantity,
            })),
        )

        return right({
            order
        })
    }
}
