import { UseCaseError } from "../use-case-error";

export class PaymentConfigurationError extends Error implements UseCaseError {
    constructor(
        message = 'Payment processing failed due to a missing or invalid Stripe API key.'
    ) {
        super(message)
    }
}
