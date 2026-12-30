import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { makeListChatSessionsUseCase } from "../factories/make-list-chat-sessions-use-case.ts";
import { ChatSessionPresenter } from "../presenters/chat-session-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function listChatSessionsController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdParsed = z.string().uuid().safeParse(req.userId);

  if (!userIdParsed.success) {
    return reply.status(401).send({ message: "Unauthorized." });
  }

  try {
    const useCase = makeListChatSessionsUseCase();
    const result = await useCase.execute({
      userId: userIdParsed.data,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      sessions: result.value.sessions.map(ChatSessionPresenter.toHTTP),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
