import type { FastifyInstance } from "fastify";
import { configureAiController } from "../controller/configure-ai-controller.ts";
import { getAiConfigController } from "../controller/get-ai-config-controller.ts";
import { loginRequired } from "../middleware/login-required.ts";
import { requireAdmin } from "../middleware/require-admin.ts";
import { verifyJwt } from "../middleware/verify-jwt.ts";

const aiConfigResponseSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    provider: { type: "string", example: "deepseek" },
    baseUrl: { type: "string", example: "https://api.deepseek.com" },
    model: { type: "string", example: "deepseek-chat" },
    apiKeyMasked: { type: "string", example: "sk-****1234" },
    systemPrompt: { type: ["string", "null"] },
    isActive: { type: "boolean", example: true },
    updatedById: { type: "string", format: "uuid" },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

export function adminAiRoutes(app: FastifyInstance) {
  app.get(
    "/admin/ai-config",
    {
      onRequest: [verifyJwt, loginRequired, requireAdmin],
      schema: {
        tags: ["Admin AI"],
        summary: "Obter configuração atual da IA",
        description:
          "Retorna a configuração ativa/atual do assistente de IA com a API key mascarada. Restrito a administradores.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            description: "Configuração atual retornada",
            type: "object",
            properties: {
              config: aiConfigResponseSchema,
            },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
          403: {
            description: "Acesso restrito a administradores",
            type: "object",
            properties: { message: { type: "string" } },
          },
          404: {
            description: "Configuração de IA ainda não cadastrada",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    getAiConfigController,
  );

  app.put(
    "/admin/ai-config",
    {
      onRequest: [verifyJwt, loginRequired, requireAdmin],
      schema: {
        tags: ["Admin AI"],
        summary: "Criar ou atualizar configuração da IA",
        description:
          "Configura provedor, baseUrl, modelo, API key (criptografada em repouso com AES-256-GCM), instruções extras e status ativo. Restrito a administradores.",
        security: [{ bearerAuth: [] }],
        body: {
          type: "object",
          properties: {
            provider: { type: "string", example: "deepseek" },
            baseUrl: {
              type: "string",
              format: "uri",
              example: "https://api.deepseek.com",
            },
            model: { type: "string", example: "deepseek-chat" },
            apiKey: { type: "string", example: "sk-your-deepseek-api-key" },
            systemPrompt: { type: ["string", "null"] },
            isActive: { type: "boolean", example: true },
          },
        },
        response: {
          200: {
            description: "Configuração salva com sucesso",
            type: "object",
            properties: {
              config: aiConfigResponseSchema,
            },
          },
          400: {
            description: "Dados inválidos ou API key obrigatória na primeira configuração",
            type: "object",
            properties: { message: { type: "string" } },
          },
          401: {
            description: "Não autorizado",
            type: "object",
            properties: { message: { type: "string" } },
          },
          403: {
            description: "Acesso restrito a administradores",
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    configureAiController,
  );
}
