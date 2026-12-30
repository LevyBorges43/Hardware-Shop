import type { FastifyInstance } from "fastify";
import { cancelPendingActionController } from "../controller/cancel-pending-action-controller.ts";
import { confirmPendingActionController } from "../controller/confirm-pending-action-controller.ts";
import { createChatSessionController } from "../controller/create-chat-session-controller.ts";
import { getChatSessionMessagesController } from "../controller/get-chat-session-messages-controller.ts";
import { listChatSessionsController } from "../controller/list-chat-sessions-controller.ts";
import { sendChatMessageController } from "../controller/send-chat-message-controller.ts";
import { loginRequired } from "../middleware/login-required.ts";
import { verifyJwt } from "../middleware/verify-jwt.ts";

const chatSessionSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    userId: { type: "string", format: "uuid" },
    title: { type: ["string", "null"] },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

const chatMessageSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    sessionId: { type: "string", format: "uuid" },
    role: { type: "string", enum: ["USER", "ASSISTANT", "SYSTEM"] },
    content: { type: "string" },
    createdAt: { type: "string", format: "date-time" },
  },
};

const pendingActionSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    sessionId: { type: "string", format: "uuid" },
    type: { type: "string", enum: ["ADD_TO_CART", "REMOVE_FROM_CART"] },
    status: {
      type: "string",
      enum: ["PENDING", "CONFIRMED", "CANCELED", "EXPIRED"],
    },
    summary: { type: "string" },
    payload: {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              productId: { type: "string" },
              productName: { type: "string" },
              quantity: { type: "integer" },
              unitPrice: { type: "number" },
            },
          },
        },
        totalValue: { type: "number" },
      },
    },
    expiresAt: { type: "string", format: "date-time" },
    createdAt: { type: "string", format: "date-time" },
    resolvedAt: { type: ["string", "null"], format: "date-time" },
  },
};

const cartSnapshotSchema = {
  type: ["object", "null"],
  properties: {
    id: { type: "string", format: "uuid" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          productId: { type: "string" },
          name: { type: "string" },
          quantity: { type: "integer" },
          price: { type: "number" },
        },
      },
    },
    totalQuantity: { type: "integer" },
    totalValue: { type: "number" },
  },
};

export function chatRoutes(app: FastifyInstance) {
  app.post(
    "/chat/sessions",
    {
      onRequest: [verifyJwt, loginRequired],
      schema: {
        tags: ["AI Assistant"],
        summary: "Criar sessão de chat com o assistente de hardware",
        description:
          "Inicia uma nova sessão de conversa para o usuário autenticado.",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          properties: {
            title: { type: "string", example: "Montagem PC Gamer RTX" },
          },
        },
        response: {
          201: {
            description: "Sessão criada com sucesso",
            type: "object",
            properties: {
              session: chatSessionSchema,
            },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    createChatSessionController,
  );

  app.get(
    "/chat/sessions",
    {
      onRequest: [verifyJwt, loginRequired],
      schema: {
        tags: ["AI Assistant"],
        summary: "Listar sessões de chat do usuário",
        description:
          "Retorna todas as sessões de conversa pertencentes ao usuário autenticado.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            description: "Sessões retornadas",
            type: "object",
            properties: {
              sessions: {
                type: "array",
                items: chatSessionSchema,
              },
            },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    listChatSessionsController,
  );

  app.get(
    "/chat/sessions/:sessionId/messages",
    {
      onRequest: [verifyJwt, loginRequired],
      schema: {
        tags: ["AI Assistant"],
        summary: "Obter histórico de mensagens e ações pendentes da sessão",
        description:
          "Retorna as mensagens da sessão e eventuais ações pendentes ainda válidas.",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          required: ["sessionId"],
          properties: {
            sessionId: { type: "string", format: "uuid" },
          },
        },
        response: {
          200: {
            description: "Histórico da sessão retornado",
            type: "object",
            properties: {
              session: chatSessionSchema,
              messages: {
                type: "array",
                items: chatMessageSchema,
              },
              pendingActions: {
                type: "array",
                items: pendingActionSchema,
              },
            },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
          403: {
            description: "Sessão pertence a outro usuário",
            type: "object",
            properties: { message: { type: "string" } },
          },
          404: {
            description: "Sessão não encontrada",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    getChatSessionMessagesController,
  );

  app.post(
    "/chat/sessions/:sessionId/messages",
    {
      onRequest: [verifyJwt, loginRequired],
      schema: {
        tags: ["AI Assistant"],
        summary: "Enviar mensagem ao assistente de IA",
        description:
          "Envia uma mensagem do cliente ao assistente de hardware. Tools de leitura executam automaticamente; ações de carrinho são consolidadas em uma única PendingAction aguardando confirmação.",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          required: ["sessionId"],
          properties: {
            sessionId: { type: "string", format: "uuid" },
          },
        },
        body: {
          type: "object",
          required: ["content"],
          properties: {
            content: {
              type: "string",
              example: "Monte um PC gamer custo-benefício com uma RTX",
            },
          },
        },
        response: {
          200: {
            description: "Resposta do assistente retornada",
            type: "object",
            properties: {
              message: chatMessageSchema,
              pendingAction: {
                oneOf: [pendingActionSchema, { type: "null" }],
              },
            },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
          403: {
            description: "Sessão pertence a outro usuário",
            type: "object",
            properties: { message: { type: "string" } },
          },
          404: {
            description: "Sessão não encontrada",
            type: "object",
            properties: { message: { type: "string" } },
          },
          502: {
            description: "Erro ao comunicar com o provedor de IA",
            type: "object",
            properties: { message: { type: "string" } },
          },
          503: {
            description: "Assistente de IA não configurado ou desativado",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    sendChatMessageController,
  );

  app.post(
    "/chat/actions/:actionId/confirm",
    {
      onRequest: [verifyJwt, loginRequired],
      schema: {
        tags: ["AI Assistant"],
        summary: "Confirmar ação pendente do assistente",
        description:
          "Executa em lote os itens propostos pelo assistente (adição ou remoção do carrinho) após validação de posse, validade e estoque.",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          required: ["actionId"],
          properties: {
            actionId: { type: "string", format: "uuid" },
          },
        },
        response: {
          200: {
            description: "Ação confirmada e aplicada ao carrinho",
            type: "object",
            properties: {
              action: pendingActionSchema,
              cart: cartSnapshotSchema,
            },
          },
          400: {
            description: "Estoque insuficiente para um ou mais itens",
            type: "object",
            properties: { message: { type: "string" } },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
          403: {
            description: "Ação pertence a outro usuário",
            type: "object",
            properties: { message: { type: "string" } },
          },
          404: {
            description: "Ação ou produto não encontrado",
            type: "object",
            properties: { message: { type: "string" } },
          },
          409: {
            description: "Ação já resolvida anteriormente",
            type: "object",
            properties: { message: { type: "string" } },
          },
          410: {
            description: "Ação pendente expirada",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    confirmPendingActionController,
  );

  app.post(
    "/chat/actions/:actionId/cancel",
    {
      onRequest: [verifyJwt, loginRequired],
      schema: {
        tags: ["AI Assistant"],
        summary: "Cancelar ação pendente do assistente",
        description:
          "Cancela uma proposta pendente de alteração no carrinho e registra o cancelamento no histórico da conversa.",
        security: [{ bearerAuth: [] }],
        params: {
          type: "object",
          required: ["actionId"],
          properties: {
            actionId: { type: "string", format: "uuid" },
          },
        },
        response: {
          200: {
            description: "Ação cancelada com sucesso",
            type: "object",
            properties: {
              action: pendingActionSchema,
            },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
          403: {
            description: "Ação pertence a outro usuário",
            type: "object",
            properties: { message: { type: "string" } },
          },
          404: {
            description: "Ação não encontrada",
            type: "object",
            properties: { message: { type: "string" } },
          },
          409: {
            description: "Ação já resolvida anteriormente",
            type: "object",
            properties: { message: { type: "string" } },
          },
          410: {
            description: "Ação pendente expirada",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    cancelPendingActionController,
  );
}
