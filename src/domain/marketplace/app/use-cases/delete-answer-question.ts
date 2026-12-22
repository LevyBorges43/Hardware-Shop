import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { Either } from "#src/core/either.ts";
import type { AnswerQuestionRepository } from "../repo/answer-question-repository.ts";
import { left, right } from "#src/core/either.ts";1

interface DeleteAnswerQuestionUseCaseRequest {
    authorId: string;
    answerId: string;
}

type DeleteAnswerQuestionUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError, {}>

export class DeleteAnswerQuestionUseCase {
    private answerQuestionRepository: AnswerQuestionRepository;

    constructor(
        answerQuestionRepository: AnswerQuestionRepository,
    ) {
      this.answerQuestionRepository = answerQuestionRepository;
    }

    async execute({
        authorId,
        answerId,
    }: DeleteAnswerQuestionUseCaseRequest): Promise<DeleteAnswerQuestionUseCaseResponse> {

        const answerQuestion = await this.answerQuestionRepository.findById(answerId)

        if (!answerQuestion) {
            return left(new ResourceNotFoundError())
        }

        if (answerQuestion.authorId.toString() !== authorId) {
            return left(new UserNotAllowedError)
        }

        await this.answerQuestionRepository.delete(answerId)

        return right({})
    }
}