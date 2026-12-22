import { type Either, left, right } from "#src/core/either.ts";
import type { QuestionRepository } from "../repo/question-repository.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { Question } from "../../enterprise/entities/question.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

interface CreateQuestionUseCaseRequest {
    authorId: string;
    productId: string;
    content: string;
}

type CreateQuestiontUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError, {
    question: Question
}>


export class CreateQuestionUseCase {
    private questionRepository: QuestionRepository;
    private productRepository: ProductRepository;

    constructor(
        questionRepository: QuestionRepository,
        productRepository: ProductRepository
    ) {
      this.questionRepository = questionRepository;
      this.productRepository = productRepository;
    }

    async execute({
        authorId,
        productId,
        content
    }: CreateQuestionUseCaseRequest): Promise<CreateQuestiontUseCaseResponse> {
        const product = await this.productRepository.findById(productId)

        if (!product) {
            return left(new ResourceNotFoundError())
        }

        if (product.authorId.toString() === authorId) {
            return left(new UserNotAllowedError())
        }

        const question = Question.create({
            authorId: new UniqueEntityId(authorId),
            productId: new UniqueEntityId(productId),
            content: content
        })

        await this.questionRepository.save(question)

        return right({
            question
        })
    }
}