import { CheckoutUseCase } from "#src/domain/orders/app/use-cases/checkout.ts";
import { StripePaymentGateway } from "#src/domain/orders/infra/payments/stripe-payment-gateway.ts";
import { ProductRepositoryAdapter } from "#src/infra/adapters/product-repository-adapter.ts";
import { PrismaCartRepository } from "#src/infra/db/repo/prisma-cart-repository.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { stripe } from "#src/infra/libs/stripe.ts";

export function makeCheckoutUseCase() {
  const orderRepository = new PrismaOrderRepository();
  const paymentGateway = new StripePaymentGateway(stripe);
  const productRepository = new PrismaProductRepository();
  const productGateway = new ProductRepositoryAdapter(productRepository);
  const cartRepository = new PrismaCartRepository();
  const checkoutUseCase = new CheckoutUseCase(
    orderRepository,
    paymentGateway,
    productGateway,
    cartRepository
  );

  return checkoutUseCase;
}
