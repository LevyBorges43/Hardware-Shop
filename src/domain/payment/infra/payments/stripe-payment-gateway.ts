import { PaymentGateway } from "../../app/gateways/payment-gateway";
import { PaymentConfigurationError } from "@/core/errors/payment-configuration-error";
import Stripe, { type Stripe as StripeClient } from "stripe";

export class StripePaymentGateway implements PaymentGateway {
    constructor(private stripe: StripeClient) { }

    async processPayment(amount: number, paymentMethodId: string): Promise<{ transactionId: string }> {
        try {
            const paymentIntent = await this.stripe.paymentIntents.create({
                amount: amount,
                currency: 'brl',
                payment_method: paymentMethodId,
                confirm: true,
            })

            if (paymentIntent.status !== 'succeeded') {
                throw new Error('Payment processing failed.')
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

            throw error
        }
    }
}