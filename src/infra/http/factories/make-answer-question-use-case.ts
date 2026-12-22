import { CreateAnswerQuestionUseCase } from "#src/domain/marketplace/app/use-cases/create-answer-question.ts"
import { PrismaAnswerRepository } from "#src/infra/db/repo/prisma-answer-repository.ts"
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts"
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts"

export function makeCreateAnswerQuestionUseCase(){
    const productsRepository = new PrismaProductRepository()
    const questionsRepository = new PrismaQuestionRepository()
    const answersRepository = new PrismaAnswerRepository()
    const createAnswerQuestionUseCase = new CreateAnswerQuestionUseCase(productsRepository,questionsRepository, answersRepository)

    return createAnswerQuestionUseCase
}