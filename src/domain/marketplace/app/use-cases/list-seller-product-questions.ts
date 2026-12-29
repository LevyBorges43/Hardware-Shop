import { left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { Either } from "#src/core/either.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { Question } from "../../enterprise/entities/question.ts";
import type { QuestionRepository } from "../repo/question-repository.ts";

interface ListSellerProductQuestionsUseCaseRequest {
    userId: string;
    page: number
}

type ListSellerProductQuestionsUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError, {
    questions: Question[]
}>

export class ListSellerProductQuestionsUseCase {
    private usersRepository: UsersRepository;
    private questionsRepository: QuestionRepository;

    constructor(
        usersRepository: UsersRepository,
        questionsRepository: QuestionRepository,
    ) {
      this.usersRepository = usersRepository;
      this.questionsRepository = questionsRepository;
    }

    async execute({
        userId,
        page
    }: ListSellerProductQuestionsUseCaseRequest): Promise<ListSellerProductQuestionsUseCaseResponse> {
        const user = await this.usersRepository.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        if (user.role.value !== 'Seller') {
            return left(new UserNotAllowedError())
        }

        const questions = await this.questionsRepository.findManyQuestionsBySellerId(user.id.toString(), { page })

        return right({
            questions
        })
    }
}