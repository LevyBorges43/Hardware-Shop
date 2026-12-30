import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { makeCreateChatSessionUseCase } from "../factories/make-create-chat-session-use-case.ts";
import { ChatSessionPresenter } from "../presenters/chat-session-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function createChatSessionController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdSchema = z.string().uuid();
  const bodySchema = z
    .object({
      title: z.string().max(120).optional(),
    })
    .optional();

  const userIdParsed = userIdSchema.safeParse(req.userId);
  const bodyParsed = bodySchema.safeParse(req.body);

  if (!userIdParsed.success || !bodyParsed.success) {
    return reply.status(400).send({ message: "Invalid request payload." });
  }

  try {
    const useCase = makeCreateChatSessionUseCase();
    const result = await useCase.execute({
      userId: userIdParsed.data,
      title: bodyParsed.data?.title,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(201).send({
      session: ChatSessionPresenter.toHTTP(result.value.session),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
