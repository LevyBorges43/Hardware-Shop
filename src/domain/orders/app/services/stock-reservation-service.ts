import { type Either, left, right } from "#src/core/either.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import type { ProductGateway } from "../gateways/product-gateway.ts";

export interface StockReservationItem {
    productId: string;
    quantity: number;
}

export type StockReservationResult = Either<
    InsufficientStockError,
    StockReservationItem[]
>

export class StockReservationService {
    private productGateway: ProductGateway;

    constructor(productGateway: ProductGateway) {
      this.productGateway = productGateway;
    }

    async reserve(items: StockReservationItem[]): Promise<StockReservationResult> {
        const reservedItems: StockReservationItem[] = []

        try {
            for (const item of items) {
                const decremented = await this.productGateway.decrementStock(
                    item.productId,
                    item.quantity
                )

                if (!decremented) {
                    await this.release(reservedItems)
                    const latestProduct = await this.productGateway.findById(item.productId)
                    return left(new InsufficientStockError(latestProduct?.stock ?? 0))
                }

                reservedItems.push(item)
            }

            return right(reservedItems)
        } catch (error) {
            await this.release(reservedItems)
            throw error
        }
    }

    async release(items: StockReservationItem[]): Promise<void> {
        for (const { productId, quantity } of items) {
            await this.productGateway.incrementStock(productId, quantity)
        }
    }
}
