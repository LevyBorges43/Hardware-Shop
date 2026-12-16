import { OrderRepository } from "../repo/order-repository";
import { PaymentGateway } from "../gateways/payment-gateway";
import { Order } from "../../enterprise/entities/order";
import { OrderItem } from "../../enterprise/entities/order-item";
import { Either, left, right } from "@/core/either";
import { UniqueEntityId } from "@/core/unique-entity-id";
import { ProductRepository } from "@/domain/marketplace/app/repo/product-repository";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { InsufficientStockError } from "@/core/errors/insufficient-stock-error";
import { PriceMismatchError } from "@/core/errors/price-mismatch-error";

interface CheckoutUseCaseRequest {
    clientId: string;
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    paymentMethodId: string;
}

type CheckoutUseCaseResponse = Either<
    ResourceNotFoundError | InsufficientStockError | PriceMismatchError,
    { order: Order }
>

export class CheckoutUseCase {
    constructor(
        private orderRepository: OrderRepository,
        private paymentGateway: PaymentGateway,
        private productRepository: ProductRepository
    ) { }

    async execute({
        clientId,
        productId,
        productName,
        quantity,
        price,
        paymentMethodId
    }: CheckoutUseCaseRequest): Promise<CheckoutUseCaseResponse> {

        const product = await this.productRepository.findById(productId)

        if (!product) {
            return left(new ResourceNotFoundError())
        }

        if (product.stock < quantity) {
            return left(new InsufficientStockError(product.stock))
        }

        if (price !== product.price) {
            return left(new PriceMismatchError())
        }

        const orderItem = OrderItem.create({
            clientId: new UniqueEntityId(clientId),
            productId: product.id,
            productName,
            quantity,
            price: product.price
        })

        const order = Order.create({
            items: [orderItem],
        })

        await this.orderRepository.create(order)

        try {
            product.stock -= quantity
            await this.productRepository.save(product)

            await this.paymentGateway.processPayment(
                order.totalValue,
                paymentMethodId
            );

            await this.orderRepository.save(order)

            return right({
                order
            });

        } catch (error) {
            product.stock += quantity
            await this.productRepository.save(product)

            order.cancel()
            await this.orderRepository.save(order)
            throw error
        }
    }
}
