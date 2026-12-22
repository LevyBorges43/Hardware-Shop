import { type Either, left, right } from "#src/core/either.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { PaymentConfigurationError } from "#src/core/errors/payment-configuration-error.ts";
import { PaymentDeclinedError } from "#src/core/errors/payment-declined-error.ts";
import { PriceMismatchError } from "#src/core/errors/price-mismatch-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { CartRepository } from "#src/domain/marketplace/app/repo/cart-repository.ts";
import type { ProductRepository } from "#src/domain/marketplace/app/repo/product-repository.ts";
import { Cart } from "#src/domain/marketplace/enterprise/entities/cart.ts";
import { Order } from "../../enterprise/entities/order.ts";
import { OrderSplitter } from "../../enterprise/services/order-splitter.ts";
import type { PaymentGateway } from "../gateways/payment-gateway.ts";
import type { OrderRepository } from "../repo/order-repository.ts";
import { CartCheckoutValidator } from "../services/cart-checkout-validator.ts";
import { StockReservationService } from "../services/stock-reservation-service.ts";

interface CheckoutUseCaseRequest {
    clientId: string;
    paymentMethodId: string;
}

type CheckoutUseCaseResponse = Either<
    | ResourceNotFoundError
    | InsufficientStockError
    | PriceMismatchError
    | PaymentConfigurationError
    | PaymentDeclinedError,
    { orders: Order[] }
>

export class CheckoutUseCase {
    private cartValidator: CartCheckoutValidator
    private stockReservation: StockReservationService

    private orderRepository: OrderRepository;
    private paymentGateway: PaymentGateway;
    private cartRepository: CartRepository;

    constructor(
        orderRepository: OrderRepository,
        paymentGateway: PaymentGateway,
        productRepository: ProductRepository,
        cartRepository: CartRepository,
        cartValidator?: CartCheckoutValidator,
        stockReservation?: StockReservationService
    ) {
      this.orderRepository = orderRepository;
      this.paymentGateway = paymentGateway;
      this.cartRepository = cartRepository;
        this.cartValidator = cartValidator ?? new CartCheckoutValidator(productRepository)
        this.stockReservation = stockReservation ?? new StockReservationService(productRepository)
    }

    async execute({
        clientId,
        paymentMethodId
    }: CheckoutUseCaseRequest): Promise<CheckoutUseCaseResponse> {
        const cart = await this.cartRepository.findByExistingCart(clientId)

        if (!cart || cart.items.getItems().length === 0) {
            return left(new ResourceNotFoundError())
        }

       const validationResult = await this.cartValidator.validate(cart.items.getItems())

        if (validationResult.isLeft()) {
            return left(validationResult.value)
        }

       const validatedItems = validationResult.value

       const { drafts, totalAmount } = OrderSplitter.splitBySeller(clientId, validatedItems)

        const reservationResult = await this.stockReservation.reserve(
            validatedItems.map(({ product, cartItem }) => ({
                productId: product.id.toString(),
                quantity: cartItem.quantity,
            }))
        )
        if (reservationResult.isLeft()) {
            return left(reservationResult.value)
        }

        try {
            await this.paymentGateway.processPayment(totalAmount, paymentMethodId)
        } catch (error) {
            await this.stockReservation.release(reservationResult.value)

            if (
                error instanceof PaymentDeclinedError ||
                error instanceof PaymentConfigurationError
            ) {
                return left(error)
            }

            throw error
        }

      const orders = OrderSplitter.buildOrders(drafts)

        for (const order of orders) {
            await this.orderRepository.create(order)
        }

        await this.clearCartSafely(cart)

        return right({ orders })
    }

    private async clearCartSafely(cart: Cart): Promise<void> {
        try {
            cart.clear()
            await this.cartRepository.save(cart)
        } catch (error) {
            console.error('Failed to clear cart after successful checkout:', error)
        }
    }
}
