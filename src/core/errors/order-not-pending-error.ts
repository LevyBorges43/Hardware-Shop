import { UseCaseError } from "../use-case-error";

export class OrderNotPendingError extends Error implements UseCaseError {
    constructor(message = 'Only pending orders can be modified.') {
        super(message)
    }
}
