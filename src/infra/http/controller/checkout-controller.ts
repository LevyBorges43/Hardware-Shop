import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeCheckoutUseCase } from "../factories/make-checkout-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { OrderPresenter } from "../presenters/order-presenter.ts";

export async function checkoutController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdSchema = z.string().uuid();
  const bodySchema = z.object({
    paymentMethodId: z.string().min(1),
  });

  const clientId = userIdSchema.parse(req.userId);
  const { paymentMethodId } = bodySchema.parse(req.body);

  try {
    const checkoutUseCase = makeCheckoutUseCase();
    const result = await checkoutUseCase.execute({
      clientId,
      paymentMethodId,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(201).send({
      orders: result.value.orders.map(OrderPresenter.toHTTP),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
