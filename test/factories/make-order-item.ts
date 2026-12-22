import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { OrderItem } from "#src/domain/payment/enterprise/entities/order-item.ts";

export function makeOrderItem(
    override: Partial<{
        clientId: UniqueEntityId
        productId: UniqueEntityId
        productName: string
        quantity: number
        price: number
    }> = {},
    id?: UniqueEntityId
) {
    return OrderItem.create({
        clientId: override.clientId ?? new UniqueEntityId(),
        productId: override.productId ?? new UniqueEntityId(),
        productName: override.productName ?? 'RTX 3060',
        quantity: override.quantity ?? 1,
        price: override.price ?? 1300,
    }, id)
}