import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeCreateQuestionUseCase } from "../factories/make-create-question-use-case.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

export async function createQuestionController(req: FastifyRequest, reply: FastifyReply){
    const idSchema = z.string().uuid()

    const productIdSchema = z.object({
        productId: z.string().uuid()
    })

    const contentSchema = z.object({
        content: z.string().max(500)
    })

    const id = idSchema.parse(req.userId)
    const { productId } = productIdSchema.parse(req.params)
    const { content } = contentSchema.parse(req.body)

    try {
        const createQuestionUseCase = makeCreateQuestionUseCase()

        const result = await createQuestionUseCase.execute({
            authorId: id,
            productId,
            content
        })
       
        if(result.isLeft()){
            return HttpErrorPresenter.toHTTP(result.value, reply) 
        }
     
        return reply.status(201).send({message:"Question created."})
    } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}