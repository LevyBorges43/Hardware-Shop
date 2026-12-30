import type { FastifyReply, FastifyRequest } from "fastify";
import { makeGetAiConfigUseCase } from "../factories/make-get-ai-config-use-case.ts";
import { AiConfigPresenter } from "../presenters/ai-config-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function getAiConfigController(
  _req: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const getAiConfigUseCase = makeGetAiConfigUseCase();
    const result = await getAiConfigUseCase.execute();

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      config: AiConfigPresenter.toHTTP(
        result.value.config,
        result.value.maskedApiKey,
      ),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
