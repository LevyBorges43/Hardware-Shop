import { ListAnswersByProductQuestionsUseCase } from "#src/domain/marketplace/app/use-cases/list-answers-by-product-questions.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";
import { PrismaAnswerRepository } from "#src/infra/db/repo/prisma-answer-repository.ts";

export function makeListAnswersByProductQuestionsUseCase(){
    const questionsRepository = new PrismaQuestionRepository()
    const answerQuestionRepository = new PrismaAnswerRepository()

    const listAnswersByProductQuestionsUseCase = new ListAnswersByProductQuestionsUseCase(questionsRepository, answerQuestionRepository)
    return listAnswersByProductQuestionsUseCase
}
