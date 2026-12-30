import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { makeSendChatMessageUseCase } from "../factories/make-send-chat-message-use-case.ts";
import { ChatMessagePresenter } from "../presenters/chat-message-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { PendingActionPresenter } from "../presenters/pending-action-presenter.ts";

export async function sendChatMessageController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdParsed = z.string().uuid().safeParse(req.userId);
  const paramsParsed = z
    .object({
      sessionId: z.string().uuid(),
    })
    .safeParse(req.params);
  const bodyParsed = z
    .object({
      content: z.string().trim().min(1).max(4000),
    })
    .safeParse(req.body);

  if (!userIdParsed.success || !paramsParsed.success || !bodyParsed.success) {
    return reply.status(400).send({ message: "Invalid request payload." });
  }

  try {
    const useCase = makeSendChatMessageUseCase();
    const result = await useCase.execute({
      sessionId: paramsParsed.data.sessionId,
      userId: userIdParsed.data,
      content: bodyParsed.data.content,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      message: ChatMessagePresenter.toHTTP(result.value.message),
      pendingAction: result.value.pendingAction
        ? PendingActionPresenter.toHTTP(result.value.pendingAction)
        : null,
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
