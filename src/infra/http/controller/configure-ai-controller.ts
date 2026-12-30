import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { makeConfigureAiUseCase } from "../factories/make-configure-ai-use-case.ts";
import { AiConfigPresenter } from "../presenters/ai-config-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function configureAiController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdSchema = z.string().uuid();
  const bodySchema = z.object({
    provider: z.string().min(1).max(60).optional(),
    baseUrl: z.string().url().optional(),
    model: z.string().min(1).max(120).optional(),
    apiKey: z.string().min(1).optional(),
    systemPrompt: z.string().max(4000).nullable().optional(),
    isActive: z.boolean().optional(),
  });

  const userIdParsed = userIdSchema.safeParse(req.userId);
  const bodyParsed = bodySchema.safeParse(req.body);

  if (!userIdParsed.success || !bodyParsed.success) {
    return reply.status(400).send({
      message: "Invalid request payload.",
    });
  }

  try {
    const configureAiUseCase = makeConfigureAiUseCase();
    const result = await configureAiUseCase.execute({
      adminUserId: userIdParsed.data,
      ...bodyParsed.data,
    });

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
