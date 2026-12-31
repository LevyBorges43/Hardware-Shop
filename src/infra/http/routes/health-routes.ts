import type { FastifyInstance } from "fastify";

export function healthRoutes(app: FastifyInstance) {
  app.get(
    "/health",
    {
      schema: {
        tags: ["Health"],
        summary: "Verificar disponibilidade da API",
        description:
          "Retorna o status de disponibilidade da aplicação sem consultar o banco de dados (evitando acordar o compute serverless em idle).",
        response: {
          200: {
            description: "API operacional",
            type: "object",
            properties: {
              status: { type: "string", example: "ok" },
              uptime: { type: "number", example: 42.5 },
              timestamp: { type: "string", format: "date-time" },
            },
          },
        },
      },
    },
    async () => {
      return {
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      };
    }
  );
}
