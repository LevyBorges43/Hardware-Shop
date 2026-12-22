import { type Either, right } from "#src/core/either.ts";
import { AnswerQuestion } from "../../enterprise/entities/answer-question.ts";
import type { AnswerQuestionRepository } from "../repo/answer-question-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { left } from "#src/core/either.ts";

interface EditAnswerQuestionUseCaseRequest {
    authorId: string;
    answerId: string;
    content: string;
}

type EditAnswerQuestionUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError, {
    answerQuestion: AnswerQuestion
}>

export class EditAnswerQuestionUseCase {
    private answersQuestionsRepository: AnswerQuestionRepository;

    constructor(
        answersQuestionsRepository: AnswerQuestionRepository
    ) {
      this.answersQuestionsRepository = answersQuestionsRepository;
    }

    async execute({
        authorId,
        answerId,
        content
    }: EditAnswerQuestionUseCaseRequest): Promise<EditAnswerQuestionUseCaseResponse> {
        const answerQuestion = await this.answersQuestionsRepository.findById(answerId)

        if (!answerQuestion) {
            return left(new ResourceNotFoundError())
        }

        if (answerQuestion.authorId.toString() !== authorId) {
            return left(new UserNotAllowedError())
        }

        answerQuestion.content = content

        await this.answersQuestionsRepository.save(answerQuestion)

        return right({
            answerQuestion
        })

    }
}