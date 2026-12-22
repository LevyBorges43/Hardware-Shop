import { CartProduct } from "./cart-product.ts";
import { WatchedList } from "#src/core/entities/watched-list.ts";

export class CartProductList extends WatchedList<CartProduct> {
    compareItems(a: CartProduct, b: CartProduct): boolean {
        return a.productId.equals(b.productId)
    }

}