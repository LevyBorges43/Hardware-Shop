import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeUpgradeAccountToSellerUseCase } from "../factories/make-upgrade-account-to-seller-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function upgradeAccountToSellerController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const idSchema = z.string().uuid();
  const id = idSchema.parse(req.userId);

  try {
    const upgradeAccountToSellerUseCase = makeUpgradeAccountToSellerUseCase();

    const result = await upgradeAccountToSellerUseCase.execute({
      userId: id,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply
      .status(200)
      .send({ message: "Account upgraded to seller successfully." });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
