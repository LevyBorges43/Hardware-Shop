import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeListOrderConfirmedBySellerUseCase } from "../factories/make-list-order-confirmed-by-seller-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { OrderPresenter } from "../presenters/order-presenter.ts";

export async function listOrderConfirmedBySellerController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdSchema = z.string().uuid();
  const sellerId = userIdSchema.parse(req.userId);

  try {
    const listOrderConfirmedBySellerUseCase =
      makeListOrderConfirmedBySellerUseCase();
    const result = await listOrderConfirmedBySellerUseCase.execute({
      sellerId,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      orders: result.value.orders.map(OrderPresenter.toHTTP),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
