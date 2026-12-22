import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeSearchProductUseCase } from "../factories/make-search-product-use-case.ts";
import { ProductPresenter } from "../presenters/product-presenter.ts";

export async function searchProductController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const querySchema = z.object({
    search: z.string().trim().min(1),
  });

  const { search } = querySchema.parse(req.query);

  try {
    const searchProductUseCase = makeSearchProductUseCase();

    const result = await searchProductUseCase.execute({
      query: search,
    });

    if (result.isLeft()) {
      return reply.status(400).send({
        message: "Unable to search products.",
      });
    }

    return reply.status(200).send({
      products: result.value.product?.map(ProductPresenter.toHTTP) ?? [],
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
