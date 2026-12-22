import type { UseCaseError } from "../use-case-error.ts";

export class InsufficientStockError extends Error implements UseCaseError {
    constructor(availableStock?: number) {
        super(
            availableStock !== undefined
                ? `Insufficient stock. Available: ${availableStock}.`
                : 'Insufficient stock.'
        )
    }
}
