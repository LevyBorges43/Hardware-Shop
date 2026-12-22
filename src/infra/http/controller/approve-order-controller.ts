import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeApproveOrderUseCase } from "../factories/make-approve-order-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { OrderPresenter } from "../presenters/order-presenter.ts";

export async function approveOrderController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const paramsSchema = z.object({
    orderId: z.string().uuid(),
  });
  const userIdSchema = z.string().uuid();

  const { orderId } = paramsSchema.parse(req.params);
  const userId = userIdSchema.parse(req.userId);

  try {
    const approveOrderUseCase = makeApproveOrderUseCase();
    const result = await approveOrderUseCase.execute({
      orderId,
      userId,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      order: OrderPresenter.toHTTP(result.value.order),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
