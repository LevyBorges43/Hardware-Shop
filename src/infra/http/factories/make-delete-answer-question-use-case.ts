import { DeleteAnswerQuestionUseCase } from "#src/domain/marketplace/app/use-cases/delete-answer-question.ts";
import { PrismaAnswerRepository } from "#src/infra/db/repo/prisma-answer-repository.ts";

export function makeDeleteAnswerQuestionUseCase(){
    const answersRepository = new PrismaAnswerRepository()
    const deleteAnswerQuestionUseCase = new DeleteAnswerQuestionUseCase(answersRepository)

    return deleteAnswerQuestionUseCase
}