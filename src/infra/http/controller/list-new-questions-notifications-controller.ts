import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeListNewQuestionsNotificationsUseCase } from "../factories/make-list-new-questions-notifications-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { NotificationPresenter } from "../presenters/notification-presenter.ts";
import { EventType } from "#src/domain/notification/enterprise/value-objects/event-type.ts";

export async function listNewQuestionsNotificationsController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const userIdSchema = z.string().uuid();
  const userId = userIdSchema.parse(req.userId);

  try {
    const listNewQuestionsNotificationsUseCase =
      makeListNewQuestionsNotificationsUseCase();

    const result = await listNewQuestionsNotificationsUseCase.execute({
      recipientId: userId,
      eventType: EventType.questionCreated,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(200).send({
      notifications: result.value.notifications.map(NotificationPresenter.toHTTP),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
