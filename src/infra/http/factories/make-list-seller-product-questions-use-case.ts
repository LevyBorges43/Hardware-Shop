import { ListSellerProductQuestionsUseCase } from "#src/domain/catalog/app/use-cases/list-seller-product-questions.ts";
import { CatalogUsersRepositoryAdapter } from "#src/infra/adapters/catalog-users-repository-adapter.ts";
import { PrismaQuestionRepository } from "#src/infra/db/repo/prisma-question-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeListSellerProductQuestionsUseCase(){
    const usersRepository = new PrismaUsersRepository()
    const userGateway = new CatalogUsersRepositoryAdapter(usersRepository)
    const questionsRepository = new PrismaQuestionRepository()
    const listSellerProductQuestionsUseCase = new ListSellerProductQuestionsUseCase(userGateway, questionsRepository)
    
   return listSellerProductQuestionsUseCase
}