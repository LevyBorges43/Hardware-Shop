import { ListSellerProductQuestionsUseCase } from "#src/domain/marketplace/app/use-cases/list-seller-product-questions.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeListSellerProductQuestionsUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const questionsRepository = new PrismaQuestionRepository()
    const listSellerProductQuestionsUseCase = new ListSellerProductQuestionsUseCase(usersRepository, questionsRepository)
    
   return listSellerProductQuestionsUseCase
}