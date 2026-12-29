import type { Either } from "#src/core/either.ts"
import { Cart } from "../../enterprise/entities/cart.ts"
import { CartProduct } from "../../enterprise/entities/cart-product.ts";
import type { CartRepository } from "../repo/cart-repository.ts"
import type { ProductRepository } from "#src/domain/catalog/app/repo/product-repository.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { left, right } from "#src/core/either.ts";

interface AddProductToCartUseCaseRequest {
    userId: string;
    productId: string;
    quantity: number;
}

type AddProductToCartUseCaseResponse = Either<
    ResourceNotFoundError | InsufficientStockError,
    { cart: Cart }
>

export class AddProductToCartUseCase {
    private cartRepository: CartRepository;
    private productRepository: ProductRepository;

    constructor(
        cartRepository: CartRepository,
        productRepository: ProductRepository
    ) {
      this.cartRepository = cartRepository;
      this.productRepository = productRepository;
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

        const product = await this.productRepository.findById(productId)

        if (!product) {
            return left(new ResourceNotFoundError())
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
