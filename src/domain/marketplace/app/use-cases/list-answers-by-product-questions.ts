import { type Either, left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { AnswerQuestion } from "../../enterprise/entities/answer-question.ts";
import type { QuestionRepository } from "../repo/question-repository.ts";
import type { AnswerQuestionRepository } from "../repo/answer-question-repository.ts";

interface ListAnswersByProductQuestionsUseCaseRequest {
    questionId: string;
    page: number;
}

type ListAnswersByProductQuestionsUseCaseResponse = Either<ResourceNotFoundError, {
    answers: AnswerQuestion[]
}>

export class ListAnswersByProductQuestionsUseCase {
    private questionsRepository: QuestionRepository;
    private answerQuestionRepository: AnswerQuestionRepository;

    constructor(
        questionsRepository: QuestionRepository,
        answerQuestionRepository: AnswerQuestionRepository
    ) {
      this.questionsRepository = questionsRepository;
      this.answerQuestionRepository = answerQuestionRepository;
    }

    async execute({
        questionId,
        page
    }: ListAnswersByProductQuestionsUseCaseRequest): Promise<ListAnswersByProductQuestionsUseCaseResponse> {
        const question = await this.questionsRepository.findById(questionId)

        if (!question) {
            return left(new ResourceNotFoundError())
        }

        const answers = await this.answerQuestionRepository.findManyAnswersByQuestionId(questionId, { page })

        return right({
            answers
        })
    }

}