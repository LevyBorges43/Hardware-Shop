import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeUpdateCartItemQuantityUseCase } from "../factories/make-update-cart-item-quantity-use-case.ts";
import { CartPresenter } from "../presenters/cart-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function updateCartItemQuantityController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdSchema = z.string().uuid();
  const paramsSchema = z.object({
    productId: z.string().uuid(),
  });
  const bodySchema = z.object({
    quantity: z.number().int().min(0),
  });

  const userId = userIdSchema.parse(req.userId);
  const { productId } = paramsSchema.parse(req.params);
  const { quantity } = bodySchema.parse(req.body);

  try {
    const updateCartItemQuantityUseCase = makeUpdateCartItemQuantityUseCase();
    const result = await updateCartItemQuantityUseCase.execute({
      userId,
      productId,
      quantity,
    });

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
