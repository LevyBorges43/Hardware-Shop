import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeGetUserCartProduct } from "../factories/make-get-user-cart-product.ts";
import { CartPresenter } from "../presenters/cart-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function getUserProductCartController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdSchema = z.string().uuid();
  const userId = userIdSchema.parse(req.userId);

  try {
    const getUserProductCartUseCase = makeGetUserCartProduct();
    const result = await getUserProductCartUseCase.execute({ userId });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      cart: CartPresenter.toHTTP(result.value.cart),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
