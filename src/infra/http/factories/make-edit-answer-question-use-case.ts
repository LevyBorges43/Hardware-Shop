import { EditAnswerQuestionUseCase } from "#src/domain/marketplace/app/use-cases/edit-answer-question.ts";
import { PrismaAnswerRepository } from "#src/infra/db/repo/prisma-answer-repository.ts";

export function makeEditAnswerQuestionUseCase(){
    const answersQuestionsRepository = new PrismaAnswerRepository()
    const editAnswerQuestionUseCase = new EditAnswerQuestionUseCase(answersQuestionsRepository)

    return editAnswerQuestionUseCase
}