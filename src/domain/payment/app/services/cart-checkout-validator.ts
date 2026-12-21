import { Either, left, right } from "@/core/either";
import { InsufficientStockError } from "@/core/errors/insufficient-stock-error";
import { PriceMismatchError } from "@/core/errors/price-mismatch-error";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { ProductRepository } from "@/domain/marketplace/app/repo/product-repository";
import { CartProduct } from "@/domain/marketplace/enterprise/entities/cart-product";
import { Product } from "@/domain/marketplace/enterprise/entities/product";

export interface ValidatedCheckoutItem {
    product: Product;
    cartItem: CartProduct;
}

export type CartCheckoutValidationResult = Either<
    ResourceNotFoundError | InsufficientStockError | PriceMismatchError,
    ValidatedCheckoutItem[]
>

export class CartCheckoutValidator {
    constructor(private productRepository: ProductRepository) { }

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
