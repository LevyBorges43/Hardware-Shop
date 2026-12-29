import { Entity } from "#src/core/entity.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

interface CartProductProps {
    productId: UniqueEntityId;
    name: string;
    quantity: number;
    price: number;
}

export class CartProduct extends Entity<CartProductProps> {
    get productId() {
        return this.props.productId
    }

    get name() {
        return this.props.name
    }

    get quantity() {
        return this.props.quantity
    }

    get price() {
        return this.props.price
    }

    updateQuantity(quantity: number) {
        this.props.quantity = quantity
    }

    updatePrice(price: number) {
        this.props.price = price
    }

    static create(props: CartProductProps, id?: UniqueEntityId) {
        const cartItem = new CartProduct(
            {
                ...props,
            },
            id,
        )

        return cartItem
    }


}