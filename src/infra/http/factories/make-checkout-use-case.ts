import { CheckoutUseCase } from "#src/domain/payment/app/use-cases/checkout.ts";
import { StripePaymentGateway } from "#src/domain/payment/infra/payments/stripe-payment-gateway.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { stripe } from "#src/infra/libs/stripe.ts";

export function makeCheckoutUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const paymentGateway = new StripePaymentGateway(stripe);
  const productRepository = new PrismaProductRepository();
  const cartRepository = new PrismaCartRepository();
  const checkoutUseCase = new CheckoutUseCase(
    orderRepository,
    paymentGateway,
    productRepository,
    cartRepository
  );

  return checkoutUseCase;
}
