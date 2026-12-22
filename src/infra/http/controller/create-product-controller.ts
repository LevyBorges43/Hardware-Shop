import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeCreateProductUseCase } from "../factories/make-create-product-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";
import { ProductPresenter } from "../presenters/product-presenter.ts";

export async function createProductController(req: FastifyRequest, reply: FastifyReply){
   const idSchema = z.string().uuid()
  
   const createProductSchema = z.object({
    name: z.string().max(50),
    price: z.number().min(1),
    stock: z.number().min(1),
    description: z.string().max(500),
    specs: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
    category: z.string(),
    attachmentsIds: z.string().array()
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