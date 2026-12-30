import type { Either } from "#src/core/either.ts"
import { Cart } from "../../enterprise/entities/cart.ts"
import { CartProduct } from "../../enterprise/entities/cart-product.ts";
import type { CartRepository } from "../repo/cart-repository.ts"
import type { ProductGateway } from "../gateways/product-gateway.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { left, right } from "#src/core/either.ts";

interface AddProductToCartUseCaseRequest {
    userId: string;
    productId: string;
    quantity: number;
}

type AddProductToCartUseCaseResponse = Either<
    ResourceNotFoundError | InsufficientStockError | UserNotAllowedError,
    { cart: Cart }
>

export class AddProductToCartUseCase {
    private cartRepository: CartRepository;
    private productGateway: ProductGateway;

    constructor(
        cartRepository: CartRepository,
        productGateway: ProductGateway
    ) {
      this.cartRepository = cartRepository;
      this.productGateway = productGateway;
    }

    async execute({
        userId,
        productId,
        quantity
    }: AddProductToCartUseCaseRequest): Promise<AddProductToCartUseCaseResponse> {

      let cart = await this.cartRepository.findByExistingCart(userId)

        if (!cart) {
            cart = Cart.create({
                userId: new UniqueEntityId(userId)
            })
        }

        const product = await this.productGateway.findById(productId)

        if (!product) {
            return left(new ResourceNotFoundError())
        }

        if (product.sellerId === userId) {
            return left(new UserNotAllowedError())
        }

        const existingItem = cart.items
            .getItems()
            .find((item) => item.productId.toString() === productId)
        const currentQuantityInCart = existingItem ? existingItem.quantity : 0

        if (currentQuantityInCart + quantity > product.stock) {
            return left(new InsufficientStockError(product.stock))
        }

        const cartProduct = CartProduct.create({
            productId: new UniqueEntityId(productId),
            quantity,
            price: product.price,
            name: product.name
        })

        cart.addItem(cartProduct)

        await this.cartRepository.save(cart)

        return right({ cart })
    }
}
