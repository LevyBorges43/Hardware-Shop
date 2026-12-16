import { UseCaseError } from "../use-case-error";

export class PriceMismatchError extends Error implements UseCaseError {
    constructor() {
        super('Price does not match the product price.')
    }
}
