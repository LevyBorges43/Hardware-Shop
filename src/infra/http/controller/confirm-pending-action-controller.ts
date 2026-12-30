import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { makeConfirmPendingActionUseCase } from "../factories/make-confirm-pending-action-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { PendingActionPresenter } from "../presenters/pending-action-presenter.ts";

export async function confirmPendingActionController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdParsed = z.string().uuid().safeParse(req.userId);
  const paramsParsed = z
    .object({
      actionId: z.string().uuid(),
    })
    .safeParse(req.params);

  if (!userIdParsed.success || !paramsParsed.success) {
    return reply.status(400).send({ message: "Invalid request parameters." });
  }

  try {
    const useCase = makeConfirmPendingActionUseCase();
    const result = await useCase.execute({
      actionId: paramsParsed.data.actionId,
      userId: userIdParsed.data,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      action: PendingActionPresenter.toHTTP(result.value.action),
      cart: result.value.cart,
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
