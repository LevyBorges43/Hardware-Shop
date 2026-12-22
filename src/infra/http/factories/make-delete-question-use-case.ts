import { DeleteQuestionUseCase } from "#src/domain/marketplace/app/use-cases/delete-question.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";

export function makeDeleteQuestionUseCase(){
    const questionsRepository = new PrismaQuestionRepository()
    const deleteQuestionUseCase = new DeleteQuestionUseCase(questionsRepository)

    return deleteQuestionUseCase
}