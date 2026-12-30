import { describe, it, expect, vi } from 'vitest'
import Stripe, { type Stripe as StripeClient } from 'stripe'
import { StripePaymentGateway } from './stripe-payment-gateway.ts'
import { PaymentConfigurationError } from '#src/core/errors/payment-configuration-error.ts'
import { PaymentDeclinedError } from '#src/core/errors/payment-declined-error.ts'

describe('StripePaymentGateway', () => {
    function makeStripeMock(createImpl: ReturnType<typeof vi.fn>) {
        return {
            paymentIntents: {
                create: createImpl,
            },
        } as unknown as StripeClient
    }

    it('should throw PaymentConfigurationError when Stripe throws StripeAuthenticationError', async () => {
        const createMock = vi.fn().mockRejectedValueOnce(
            new Stripe.errors.StripeAuthenticationError({
                message: 'Invalid API Key provided',
                type: 'invalid_request_error',
            })
        )
        const sut = new StripePaymentGateway(makeStripeMock(createMock))

        await expect(
            sut.processPayment(1000, 'pm_card_valid')
        ).rejects.toBeInstanceOf(PaymentConfigurationError)
    })

    it('should throw PaymentConfigurationError when Stripe API key is missing', async () => {
        const createMock = vi.fn().mockRejectedValueOnce(
            new Error('Neither apiKey nor config.authenticator provided')
        )
        const sut = new StripePaymentGateway(makeStripeMock(createMock))

        await expect(
            sut.processPayment(1000, 'pm_card_valid')
        ).rejects.toBeInstanceOf(PaymentConfigurationError)
    })

    it('should create a confirmed PaymentIntent without redirects and return transactionId on success', async () => {
        const createMock = vi.fn().mockResolvedValueOnce({
            id: 'pi_success_123',
            status: 'succeeded',
        })
        const sut = new StripePaymentGateway(makeStripeMock(createMock))

        const result = await sut.processPayment(450000, 'pm_card_visa')

        expect(result).toEqual({ transactionId: 'pi_success_123' })
        expect(createMock).toHaveBeenCalledWith({
            amount: 450000,
            currency: 'brl',
            payment_method: 'pm_card_visa',
            confirm: true,
            automatic_payment_methods: {
                enabled: true,
                allow_redirects: 'never',
            },
        })
    })

    it('should throw PaymentDeclinedError when Stripe throws StripeInvalidRequestError', async () => {
        const createMock = vi.fn().mockRejectedValueOnce(
            new Stripe.errors.StripeInvalidRequestError({
                message: 'No such PaymentMethod: pm_invalid',
                type: 'invalid_request_error',
            })
        )
        const sut = new StripePaymentGateway(makeStripeMock(createMock))

        await expect(
            sut.processPayment(1000, 'pm_invalid')
        ).rejects.toThrowError(
            new PaymentDeclinedError('No such PaymentMethod: pm_invalid')
        )
    })

    it('should throw PaymentDeclinedError when Stripe throws StripeCardError', async () => {
        const createMock = vi.fn().mockRejectedValueOnce(
            new Stripe.errors.StripeCardError({
                message: 'Your card was declined.',
                type: 'card_error',
            })
        )
        const sut = new StripePaymentGateway(makeStripeMock(createMock))

        await expect(
            sut.processPayment(1000, 'pm_card_declined')
        ).rejects.toBeInstanceOf(PaymentDeclinedError)
    })

    it('should throw PaymentDeclinedError when PaymentIntent status is not succeeded', async () => {
        const createMock = vi.fn().mockResolvedValueOnce({
            id: 'pi_123',
            status: 'requires_payment_method',
        })
        const sut = new StripePaymentGateway(makeStripeMock(createMock))

        await expect(
            sut.processPayment(1000, 'pm_card_declined')
        ).rejects.toBeInstanceOf(PaymentDeclinedError)
    })

    it('should rethrow non-authentication errors from Stripe', async () => {
        const genericError = new Error('Card declined')
        const createMock = vi.fn().mockRejectedValueOnce(genericError)
        const sut = new StripePaymentGateway(makeStripeMock(createMock))

        await expect(
            sut.processPayment(1000, 'pm_card_declined')
        ).rejects.toBe(genericError)
    })
})
