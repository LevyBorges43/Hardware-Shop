import type { FastifyInstance } from "fastify";
import { loginRequired } from "../middleware/login-required.ts";
import { verifyJwt } from "../middleware/verify-jwt.ts";
import { verifySellerRole } from "../middleware/verify-user-role.ts";
import { listNewQuestionsNotificationsController } from "../controller/list-new-questions-notifications-controller.ts";
import { listNewAnswerQuestionNotificationController } from "../controller/list-new-answer-question-notification-controller.ts";

const notificationSchemaProperties = {
  id: { type: "string", format: "uuid", example: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d" },
  title: { type: "string", example: "New question in product RTX 4070" },
  content: { type: "string", example: "Essa placa é compatível com PCI Express 4.0?" },
  eventType: { type: "string", enum: ["QUESTION_CREATED", "ANSWER_QUESTION_CREATED", "ORDER_CREATED"], example: "QUESTION_CREATED" },
  createdAt: { type: "string", format: "date-time" },
};

export function notificationRoutes(app: FastifyInstance) {
  app.get(
    "/notifications/questions",
    {
      onRequest: [verifyJwt, loginRequired, verifySellerRole],
      schema: {
        tags: ["Notifications"],
        summary: "Listar notificações de novas perguntas",
        description: "Retorna a listagem de notificações de novas perguntas enviadas nos produtos do vendedor autenticado.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            description: "Lista de notificações de perguntas",
            type: "object",
            properties: {
              notifications: {
                type: "array",
                items: {
                  type: "object",
                  properties: notificationSchemaProperties,
                },
              },
            },
          },
          401: { description: "Não autorizado", type: "object", properties: { message: { type: "string" } } },
          403: { description: "Permissão insuficiente (necessário ser Seller)", type: "object", properties: { message: { type: "string" } } },
        },
      },
    },
    listNewQuestionsNotificationsController,
  );

  app.get(
    "/notifications/answers",
    {
      onRequest: [verifyJwt, loginRequired],
      schema: {
        tags: ["Notifications"],
        summary: "Listar notificações de respostas a perguntas",
        description: "Retorna a listagem de notificações de respostas para dúvidas enviadas pelo cliente autenticado.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            description: "Lista de notificações de respostas",
            type: "object",
            properties: {
              notifications: {
                type: "array",
                items: {
                  type: "object",
                  properties: notificationSchemaProperties,
                },
              },
            },
          },
          401: { description: "Não autorizado", type: "object", properties: { message: { type: "string" } } },
        },
      },
    },
    listNewAnswerQuestionNotificationController,
  );
}
