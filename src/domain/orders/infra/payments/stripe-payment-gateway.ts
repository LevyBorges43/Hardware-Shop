import type { PaymentGateway } from "../../app/gateways/payment-gateway.ts";
import { PaymentConfigurationError } from "#src/core/errors/payment-configuration-error.ts";
import { PaymentDeclinedError } from "#src/core/errors/payment-declined-error.ts";
import Stripe, { type Stripe as StripeClient } from "stripe";

export class StripePaymentGateway implements PaymentGateway {
    private stripe: StripeClient;

    constructor(stripe: StripeClient) {
      this.stripe = stripe;
    }

    async processPayment(amount: number, paymentMethodId: string): Promise<{ transactionId: string }> {
        try {
            const paymentIntent = await this.stripe.paymentIntents.create({
                amount: amount,
                currency: 'brl',
                payment_method: paymentMethodId,
                confirm: true,
                automatic_payment_methods: {
                    enabled: true,
                    allow_redirects: 'never',
                },
            })

            if (paymentIntent.status !== 'succeeded') {
                throw new PaymentDeclinedError()
            }

            return {
                transactionId: paymentIntent.id
            }
        } catch (error) {
            if (
                error instanceof Stripe.errors.StripeAuthenticationError ||
                (error instanceof Error && /api\s?key/i.test(error.message))
            ) {
                throw new PaymentConfigurationError()
            }

            if (
                error instanceof Stripe.errors.StripeCardError ||
                error instanceof Stripe.errors.StripeInvalidRequestError
            ) {
                throw new PaymentDeclinedError(error.message)
            }

            throw error
        }
    }
}
