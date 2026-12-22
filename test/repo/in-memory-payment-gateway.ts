import { PaymentDeclinedError } from '#src/core/errors/payment-declined-error.ts';
import type { PaymentGateway } from '../../src/domain/payment/app/gateways/payment-gateway.ts';

export class InMemoryPaymentGateway implements PaymentGateway {
    public shouldFail = false;

    async processPayment(_amount: number, _paymentMethodId: string): Promise<{ transactionId: string }> {
        if (this.shouldFail) {
            // Correção 3: simula recusa de pagamento com PaymentDeclinedError
            throw new PaymentDeclinedError();
        }
        return { transactionId: 'txn_' + Math.random().toString(36).slice(2) };
    }
}
