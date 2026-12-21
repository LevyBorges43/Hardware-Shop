import { OrderRepository } from "../repo/order-repository";
import { PaymentGateway } from "../gateways/payment-gateway";
import { Order } from "../../enterprise/entities/order";
import { OrderItem } from "../../enterprise/entities/order-item";
import { Either, left, right } from "@/core/either";
import { UniqueEntityId } from "@/core/unique-entity-id";
import { ProductRepository } from "@/domain/marketplace/app/repo/product-repository";
import { CartRepository } from "@/domain/marketplace/app/repo/cart-repository";
import { Product } from "@/domain/marketplace/enterprise/entities/product";
import { CartProduct } from "@/domain/marketplace/enterprise/entities/cart-product";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { InsufficientStockError } from "@/core/errors/insufficient-stock-error";
import { PriceMismatchError } from "@/core/errors/price-mismatch-error";
import { PaymentConfigurationError } from "@/core/errors/payment-configuration-error";

interface CheckoutUseCaseRequest {
    clientId: string;
    paymentMethodId: string;
}

type CheckoutUseCaseResponse = Either<
    | ResourceNotFoundError
    | InsufficientStockError
    | PriceMismatchError
    | PaymentConfigurationError,
    { order: Order }
>

export class CheckoutUseCase {
    constructor(
        private orderRepository: OrderRepository,
        private paymentGateway: PaymentGateway,
        private productRepository: ProductRepository,
        private cartRepository: CartRepository
    ) { }

    async execute({
        clientId,
        paymentMethodId
    }: CheckoutUseCaseRequest): Promise<CheckoutUseCaseResponse> {
        const cart = await this.cartRepository.findByExistingCart(clientId)

        if (!cart || cart.items.getItems().length === 0) {
            return left(new ResourceNotFoundError())
        }

        const validatedItems: { product: Product; cartItem: CartProduct }[] = []

        for (const cartItem of cart.items.getItems()) {
            const product = await this.productRepository.findById(
                cartItem.productId.toString()
            )

            if (!product) {
                return left(new ResourceNotFoundError())
            }

            if (product.stock < cartItem.quantity) {
                return left(new InsufficientStockError(product.stock))
            }

            if (cartItem.price !== product.price) {
                return left(new PriceMismatchError())
            }

            validatedItems.push({ product, cartItem })
        }

        const orderItems = validatedItems.map(({ product, cartItem }) =>
            OrderItem.create({
                clientId: new UniqueEntityId(clientId),
                productId: product.id,
                productName: product.name,
                quantity: cartItem.quantity,
                price: product.price
            })
        )

        const order = Order.create({
            items: orderItems,
        })

        await this.orderRepository.create(order)

        const decrementedItems: { product: Product; quantity: number }[] = []

        try {
            for (const { product, cartItem } of validatedItems) {
                product.stock -= cartItem.quantity
                await this.productRepository.save(product)
                decrementedItems.push({ product, quantity: cartItem.quantity })
            }

            await this.paymentGateway.processPayment(
                order.totalValue,
                paymentMethodId
            );

            await this.orderRepository.save(order)

            return right({
                order
            });

        } catch (error) {
            for (const { product, quantity } of decrementedItems) {
                product.stock += quantity
                await this.productRepository.save(product)
            }

            order.cancel()
            await this.orderRepository.save(order)

            if (error instanceof PaymentConfigurationError) {
                return left(error)
            }

            throw error
        }
    }
}
