import type { FastifyReply } from "fastify";
import { errorStatusMap } from "#src/core/errors/erros-status-map.ts";
import { PaymentConfigurationError } from "#src/core/errors/payment-configuration-error.ts";

export class HttpErrorPresenter {
  static toHTTP(error: unknown, reply: FastifyReply) {
    if (error instanceof PaymentConfigurationError) {
      console.error(error.message);
      return reply.status(503).send({
        message: "Payment service unavailable.",
      });
    }

    if (error instanceof Error) {
      const statusCode = errorStatusMap.get(error.constructor);

      if (statusCode) {
        return reply.status(statusCode).send({
          message: error.message,
        });
      }
    }

    return reply.status(500).send({
      message: "Internal server error",
    });
  }
}
