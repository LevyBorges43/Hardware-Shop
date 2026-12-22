import type { UseCaseError } from "../use-case-error.ts";

// Correção 3: implementa UseCaseError para padronizar retorno via Either (HTTP 400) no checkout
export class PaymentDeclinedError extends Error implements UseCaseError {
    constructor(message = 'Payment was declined.') {
        super(message)
    }
}