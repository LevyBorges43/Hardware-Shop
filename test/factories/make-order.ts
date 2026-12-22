import { Order, type OrderProps } from "#src/domain/payment/enterprise/entities/order.ts"
import { UniqueEntityId } from "#src/core/unique-entity-id.ts"
import { makeOrderItem } from "./make-order-item.ts"

export function makeOrder(
    override: Partial<OrderProps> = {},
    id?: UniqueEntityId
) {
    const order = Order.create(
        {
            sellerId: override.sellerId ?? new UniqueEntityId(),
            items: override.items ?? [makeOrderItem()],
            ...override,
        },
        id
    )

    return order
}
