import { type Either, left, right } from "#src/core/either.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { Question } from "../../enterprise/entities/question.ts";
import type { QuestionRepository } from "../repo/question-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";

interface EditQuestionUseCaseRequest {
    authorId: string;
    questionId: string;
    content: string
}

type EditQuestionUseCaseResponse = Either<UserNotAllowedError, {
    question: Question
}>

export class EditQuestionUseCase {
    private questionRepository: QuestionRepository;

    constructor(
        questionRepository: QuestionRepository
    ) {
      this.questionRepository = questionRepository;
    }

    async execute({
        authorId,
        questionId,
        content
    }: EditQuestionUseCaseRequest): Promise<EditQuestionUseCaseResponse> {
        const question = await this.questionRepository.findById(questionId)

        if (!question) {
            return left(new ResourceNotFoundError())
        }

        if (question.authorId.toString() !== authorId) {
            return left(new UserNotAllowedError())
        }

        question.content = content

        await this.questionRepository.save(question)

        return right({
            question
        })
    }
}