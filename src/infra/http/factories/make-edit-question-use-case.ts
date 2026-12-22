import { EditQuestionUseCase } from "#src/domain/marketplace/app/use-cases/edit-question.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";

export function makeEditQuestionUseCase(){
    const questionsRepository = new PrismaQuestionRepository()
    const editQuestionUseCase = new EditQuestionUseCase(questionsRepository)

    return editQuestionUseCase
}