import { type Either, left, right } from "#src/core/either.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { PriceMismatchError } from "#src/core/errors/price-mismatch-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { ProductRepository } from "#src/domain/marketplace/app/repo/product-repository.ts";
import { CartProduct } from "#src/domain/marketplace/enterprise/entities/cart-product.ts";
import { Product } from "#src/domain/marketplace/enterprise/entities/product.ts";

export interface ValidatedCheckoutItem {
    product: Product;
    cartItem: CartProduct;
}

export type CartCheckoutValidationResult = Either<
    ResourceNotFoundError | InsufficientStockError | PriceMismatchError,
    ValidatedCheckoutItem[]
>

export class CartCheckoutValidator {
    private productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
      this.productRepository = productRepository;
    }

    async validate(cartItems: CartProduct[]): Promise<CartCheckoutValidationResult> {
        const validatedItems: ValidatedCheckoutItem[] = []

        for (const cartItem of cartItems) {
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

        return right(validatedItems)
    }
}
