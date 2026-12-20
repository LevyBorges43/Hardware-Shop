import { CheckoutUseCase } from "@/domain/payment/app/use-cases/checkout";
import { StripePaymentGateway } from "@/domain/payment/infra/payments/stripe-payment-gateway";
import { PrismaCartRepository } from "@/infra/db/repo/prisma-cart-repository";
import { PrismaOrderRepository } from "@/infra/db/repo/prisma-order-repository";
import { PrismaProductRepository } from "@/infra/db/repo/prisma-product-repository";
import { stripe } from "@/infra/libs/stripe";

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
