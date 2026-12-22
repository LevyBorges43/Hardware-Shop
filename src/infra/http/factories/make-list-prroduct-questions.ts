import { ListProductQuestionsUseCase } from "#src/domain/marketplace/app/use-cases/list-product-questions.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";

export function makeListProductQuestionsCreateUseCase(){
    const productsRepository = new PrismaProductRepository()
    const questionsRepositorry = new PrismaQuestionRepository()

    const listProductQuestionsUseCase = new ListProductQuestionsUseCase(productsRepository, questionsRepositorry)
    return listProductQuestionsUseCase
}