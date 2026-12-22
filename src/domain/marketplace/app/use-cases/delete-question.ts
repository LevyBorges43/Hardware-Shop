import { type Either, left, right } from "#src/core/either.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import type { QuestionRepository } from "../repo/question-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";

interface DeleteQuestionUseCaseRequest {
    authorId: string;
    questionId: string;
}

type DeleteQuestionUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError, {}>

export class DeleteQuestionUseCase {
    private questionRepository: QuestionRepository;

    constructor(
        questionRepository: QuestionRepository
    ) {
      this.questionRepository = questionRepository;
    }

    async execute({
        authorId,
        questionId,
    }: DeleteQuestionUseCaseRequest): Promise<DeleteQuestionUseCaseResponse> {
        const question = await this.questionRepository.findById(questionId)

        if (!question) {
            return left(new ResourceNotFoundError())
        }

        if (question.authorId.toString() !== authorId.toString()) {
            return left(new UserNotAllowedError())
        }

        await this.questionRepository.delete(question)

        return right({})
    }
}