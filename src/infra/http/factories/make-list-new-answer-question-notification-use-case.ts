import { ListNewAnswerQuestionNotificationUseCase } from "#src/domain/notification/app/use-case/list-new-answer-question-notification.ts";
import { PrismaNotificationRepository } from "#src/infra/db/repo/prisma-notification-repository.ts";

export function makeListNewAnswerQuestionNotificationUseCase() {
  const notificationRepository = new PrismaNotificationRepository();
  const listNewAnswerQuestionNotificationUseCase = new ListNewAnswerQuestionNotificationUseCase(notificationRepository);

  return listNewAnswerQuestionNotificationUseCase;
}
