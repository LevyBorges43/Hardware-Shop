import type { UseCaseError } from "../use-case-error.ts";

export class PaymentConfigurationError extends Error implements UseCaseError {
    constructor(
        message = 'Payment processing failed due to a missing or invalid Stripe API key.'
    ) {
        super(message)
    }
}
