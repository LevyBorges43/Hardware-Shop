import { Either, left, right } from "@/core/either";
import { InsufficientStockError } from "@/core/errors/insufficient-stock-error";
import { PaymentConfigurationError } from "@/core/errors/payment-configuration-error";
import { PaymentDeclinedError } from "@/core/errors/payment-declined-error";
import { PriceMismatchError } from "@/core/errors/price-mismatch-error";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { CartRepository } from "@/domain/marketplace/app/repo/cart-repository";
import { ProductRepository } from "@/domain/marketplace/app/repo/product-repository";
import { Cart } from "@/domain/marketplace/enterprise/entities/cart";
import { Order } from "../../enterprise/entities/order";
import { OrderSplitter } from "../../enterprise/services/order-splitter";
import { PaymentGateway } from "../gateways/payment-gateway";
import { OrderRepository } from "../repo/order-repository";
import { CartCheckoutValidator } from "../services/cart-checkout-validator";
import { StockReservationService } from "../services/stock-reservation-service";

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

    constructor(
        private orderRepository: OrderRepository,
        private paymentGateway: PaymentGateway,
        productRepository: ProductRepository,
        private cartRepository: CartRepository,
        cartValidator?: CartCheckoutValidator,
        stockReservation?: StockReservationService
    ) {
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
