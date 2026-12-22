import type { UseCaseError } from "../use-case-error.ts";

export class OrderNotPendingError extends Error implements UseCaseError {
    constructor(message = 'Only pending orders can be modified.') {
        super(message)
    }
}
