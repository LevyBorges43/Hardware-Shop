import { type Either, left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { AnswerQuestion } from "../../enterprise/entities/answer-question.ts";
import type { AnswerQuestionRepository } from "../repo/answer-question-repository.ts";
import type { QuestionRepository } from "../repo/question-repository.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import { ResourceDoesNotBelongError } from "#src/core/errors/resource-does-not-belong-error.ts";

interface CreateAnswerQuestionUseCaseRequest {
    authorId: string;
    productId: string;
    questionId: string;
    content: string;
}

type CreateAnswerQuestionUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError | ResourceDoesNotBelongError, {
    answerQuestion: AnswerQuestion
}>

export class CreateAnswerQuestionUseCase {
    private productRepository: ProductRepository;
    private questionRepository: QuestionRepository;
    private answerQuestionRepository: AnswerQuestionRepository;

    constructor(
        productRepository: ProductRepository,
        questionRepository: QuestionRepository,
        answerQuestionRepository: AnswerQuestionRepository
    ) {
      this.productRepository = productRepository;
      this.questionRepository = questionRepository;
      this.answerQuestionRepository = answerQuestionRepository;
    }

    async execute({
        authorId,
        productId,
        questionId,
        content
    }: CreateAnswerQuestionUseCaseRequest): Promise<CreateAnswerQuestionUseCaseResponse> {

        const product = await this.productRepository.findById(productId)

        if (!product) {
            return left(new ResourceNotFoundError())
        }

        const question = await this.questionRepository.findById(questionId)

        if (!question) {
            return left(new ResourceNotFoundError())
        }

        if (question.productId.toString() !== product.id.toString()) {
            return left(new ResourceDoesNotBelongError())
        }

        if (product.authorId.toString() !== authorId) {
            return left(new UserNotAllowedError())
        }

        const answerQuestion = AnswerQuestion.create({
            authorId: new UniqueEntityId(authorId),
            productId: new UniqueEntityId(productId),
            questionId: new UniqueEntityId(questionId),
            content: content
        })

        await this.answerQuestionRepository.save(answerQuestion)

        return right({
            answerQuestion
        })
    }
}