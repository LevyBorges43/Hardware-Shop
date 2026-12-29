import { left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { Either } from "#src/core/either.ts";
import type { UserGateway } from "../gateways/user-gateway.ts";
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
    private userGateway: UserGateway;
    private questionsRepository: QuestionRepository;

    constructor(
        userGateway: UserGateway,
        questionsRepository: QuestionRepository,
    ) {
      this.userGateway = userGateway;
      this.questionsRepository = questionsRepository;
    }

    async execute({
        userId,
        page
    }: ListSellerProductQuestionsUseCaseRequest): Promise<ListSellerProductQuestionsUseCaseResponse> {
        const user = await this.userGateway.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        if (!user.isSeller) {
            return left(new UserNotAllowedError())
        }

        const questions = await this.questionsRepository.findManyQuestionsBySellerId(user.id, { page })

        return right({
            questions
        })
    }
}