import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeCreateProductUseCase } from "../factories/make-create-product-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { ProductPresenter } from "../presenters/product-presenter.ts";

export async function createProductController(req: FastifyRequest, reply: FastifyReply){
   const idSchema = z.string().uuid()
  
   const createProductSchema = z.object({
    name: z.string().trim().min(1).max(50),
    price: z.number().int().min(1),
    stock: z.number().int().min(1),
    description: z.string().trim().min(1).max(500),
    specs: z
      .record(
        z.string().trim().min(1).max(50),
        z.union([
          z.string().trim().min(1).max(100),
          z.number().finite(),
          z.boolean(),
        ]),
      )
      .refine(
        (specs) => {
          const count = Object.keys(specs).length;
          return count >= 1 && count <= 20;
        },
        { message: "Specs must have between 1 and 20 fields." },
      ),
    category: z.string().trim().min(1).max(50),
    attachmentsIds: z.string().uuid().array().max(10),
   })

   const id = idSchema.parse(req.userId)
   const { name, price, stock, description, specs, category, attachmentsIds} = createProductSchema.parse(req.body)

   try {
    const createProductUseCase = makeCreateProductUseCase()

    const result = await createProductUseCase.execute({
        userId: id,
        name,
        price,
        stock,
        description,
        specs,
        attachmentsIds,
        category
    })

    if(result.isLeft()){
     return HttpErrorPresenter.toHTTP(result.value, reply)
    }

   return reply.status(201).send({
         product: ProductPresenter.toHTTP(result.value.product),
    });

   } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
   
}