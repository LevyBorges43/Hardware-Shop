import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { makeGetChatSessionMessagesUseCase } from "../factories/make-get-chat-session-messages-use-case.ts";
import { ChatMessagePresenter } from "../presenters/chat-message-presenter.ts";
import { ChatSessionPresenter } from "../presenters/chat-session-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { PendingActionPresenter } from "../presenters/pending-action-presenter.ts";

export async function getChatSessionMessagesController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdParsed = z.string().uuid().safeParse(req.userId);
  const paramsParsed = z
    .object({
      sessionId: z.string().uuid(),
    })
    .safeParse(req.params);

  if (!userIdParsed.success || !paramsParsed.success) {
    return reply.status(400).send({ message: "Invalid request parameters." });
  }

  try {
    const useCase = makeGetChatSessionMessagesUseCase();
    const result = await useCase.execute({
      sessionId: paramsParsed.data.sessionId,
      userId: userIdParsed.data,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      session: ChatSessionPresenter.toHTTP(result.value.session),
      messages: result.value.messages.map(ChatMessagePresenter.toHTTP),
      pendingActions: result.value.pendingActions.map(
        PendingActionPresenter.toHTTP,
      ),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
