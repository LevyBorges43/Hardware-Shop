import { ListNewQuestionsNotificationsUseCase } from "#src/domain/notification/app/use-case/list-new-questions-notifications.ts";
import { PrismaNotificationRepository } from "#src/infra/db/repo/prisma-notification-repository.ts";

export function makeListNewQuestionsNotificationsUseCase() {
  const notificationRepository = new PrismaNotificationRepository();
  const listNewQuestionsNotificationsUseCase = new ListNewQuestionsNotificationsUseCase(notificationRepository);

  return listNewQuestionsNotificationsUseCase;
}
