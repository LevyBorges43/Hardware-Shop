import type { UseCaseError } from "../use-case-error.ts";

export class PriceMismatchError extends Error implements UseCaseError {
    constructor() {
        super('Price does not match the product price.')
    }
}
