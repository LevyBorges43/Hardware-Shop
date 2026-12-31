import { CartProductList } from "./cart-product-list.ts";
import { CartProduct } from "./cart-product.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { AggregateRoot } from "#src/core/entities/aggregate-root.ts";
import type { Optional } from "#src/core/types/optional.ts";

interface CartProps {
    id?: UniqueEntityId
    items: CartProductList
    userId: UniqueEntityId
}

export class Cart extends AggregateRoot<CartProps> {
    get items() {
        return this.props.items
    }

    get userId() {
        return this.props.userId
    }

    public addItem(newItem: CartProduct) {
        const alreadyExists = this.items.getItems().find(item => item.productId.toString() === newItem.productId.toString())

        if (alreadyExists) {
            alreadyExists.updateQuantity(alreadyExists.quantity + newItem.quantity)
            alreadyExists.updatePrice(newItem.price)
        } else {
            this.items.add(newItem)
        }
    }

    get getTotalQuantity() {
        return this.items.getItems().reduce((acc, item) => {
            return acc + item.quantity
        }, 0)
    }

    get totalValue() {
        return this.items.getItems().reduce((acc, item) => {
            return acc + (item.price * item.quantity)
        }, 0)
    }

    removeItem(productId: string) {
        const item = this.items.getItems().find(item => item.productId.toString() === productId)

        if (item) {
            this.items.remove(item)
        }
    }

    public updateItemQuantity(productId: string, quantity: number, price?: number): boolean {
        const item = this.items.getItems().find(item => item.productId.toString() === productId)

        if (!item) {
            return false
        }

        if (quantity <= 0) {
            this.items.remove(item)
            return true
        }

        item.updateQuantity(quantity)

        if (price !== undefined) {
            item.updatePrice(price)
        }

        return true
    }

    clear() {
        this.items.update([])
    }

    static create(props: Optional<CartProps, 'items'>, id?: UniqueEntityId) {
        return new Cart({
            ...props,
            items: props.items ?? new CartProductList([]),
        }, id)
    }

}