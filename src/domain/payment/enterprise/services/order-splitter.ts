import { UniqueEntityId } from "@/core/unique-entity-id";
import { Order } from "../entities/order";
import { OrderItem } from "../entities/order-item";
import { ValidatedCheckoutItem } from "../../app/services/cart-checkout-validator";

export interface SellerOrderDraft {
    sellerId: string;
    items: OrderItem[];
}

export interface OrderSplitResult {
    drafts: SellerOrderDraft[];
    totalAmount: number;
}

export class OrderSplitter {
    static splitBySeller(
        clientId: string,
        validatedItems: ValidatedCheckoutItem[]
    ): OrderSplitResult {
        const itemsBySeller = new Map<string, OrderItem[]>()
        let totalAmount = 0

        for (const { product, cartItem } of validatedItems) {
            const sellerId = product.authorId.toString()
            const sellerItems = itemsBySeller.get(sellerId) ?? []

            sellerItems.push(
                OrderItem.create({
                    clientId: new UniqueEntityId(clientId),
                    productId: product.id,
                    productName: product.name,
                    quantity: cartItem.quantity,
                    price: product.price,
                })
            )

            itemsBySeller.set(sellerId, sellerItems)
            totalAmount += product.price * cartItem.quantity
        }

        const drafts: SellerOrderDraft[] = Array.from(itemsBySeller.entries()).map(
            ([sellerId, items]) => ({ sellerId, items })
        )

        return { drafts, totalAmount }
    }

    static buildOrders(drafts: SellerOrderDraft[]): Order[] {
        return drafts.map(({ sellerId, items }) =>
            Order.create({
                sellerId: new UniqueEntityId(sellerId),
                items,
            })
        )
    }
}
