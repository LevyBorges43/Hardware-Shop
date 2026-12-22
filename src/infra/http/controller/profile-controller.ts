import type { FastifyReply, FastifyRequest } from "fastify";
import { makeGetUserProfileUseCase } from "../factories/make-get-user-profile-use-case.ts";
import { UserPresenter } from "../presenters/user-presenter.ts";

export async function profileController(req: FastifyRequest, reply: FastifyReply) {
  await req.jwtVerify();

  const getUserProfile = makeGetUserProfileUseCase();
  try {
    const result = await getUserProfile.execute({
      id: req.user.sub,
    });

    if (result.isLeft()) {
      return;
    }

    return reply.status(200).send({
      user: UserPresenter.toHTTP(result.value.user),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
