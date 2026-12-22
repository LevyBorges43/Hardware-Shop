import { OnQuestionCreated } from "#src/domain/notification/app/subscriber/on-question-created.ts";
import { OnAnswerQuestionCreated } from "#src/domain/notification/app/subscriber/on-answer-question-created.ts";
import { OnOrderCreated } from "#src/domain/notification/app/subscriber/on-order-created-event.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";
import { PrismaOrderRepository } from "#src/infra/db/repo/prisma-order-repository.ts";
import { SendNotificationUseCase } from "#src/domain/notification/app/use-case/send-notification.ts";
import { PrismaNotificationRepository } from "#src/infra/db/repo/prisma-notification-repository.ts";
import { outboxRelay } from "../db/outbox/outbox-relay.ts";

export function registerNotificationSubscribers() {
  const notificationRepository = new PrismaNotificationRepository();
  const sendNotificationUseCase = new SendNotificationUseCase(notificationRepository);
  const productRepository = new PrismaProductRepository();
  const questionRepository = new PrismaQuestionRepository();
  const orderRepository = new PrismaOrderRepository();

  new OnQuestionCreated(productRepository, sendNotificationUseCase);
  new OnAnswerQuestionCreated(questionRepository, sendNotificationUseCase);
  new OnOrderCreated(orderRepository, sendNotificationUseCase);
}

export { outboxRelay };


