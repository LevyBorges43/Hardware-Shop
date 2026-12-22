import { CreateQuestionUseCase } from "#src/domain/marketplace/app/use-cases/create-question.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";

export function makeCreateQuestionUseCase(){
    const questionRepository = new PrismaQuestionRepository()
    const productRepository = new PrismaProductRepository()

    const createQuestionUseCase = new CreateQuestionUseCase(questionRepository, productRepository)
    return createQuestionUseCase
}