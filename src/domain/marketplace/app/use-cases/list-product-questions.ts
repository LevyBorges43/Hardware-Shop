import { left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { Either } from "#src/core/either.ts";
import { Question } from "../../enterprise/entities/question.ts";
import type { QuestionRepository } from "../repo/question-repository.ts";
import type { ProductRepository } from "../repo/product-repository.ts";

interface ListProductQuestionsUseCaseRequest {
    productId: string;
    page: number
}

type ListProductQuestionsUseCaseResponse = Either<ResourceNotFoundError, {
    questions: Question[]
}>

export class ListProductQuestionsUseCase {
    private productsRepository: ProductRepository;
    private questionsRepository: QuestionRepository;

    constructor(
        productsRepository: ProductRepository,
        questionsRepository: QuestionRepository,
    ) {
      this.productsRepository = productsRepository;
      this.questionsRepository = questionsRepository;
    }

    async execute({
        productId,
        page
    }: ListProductQuestionsUseCaseRequest): Promise<ListProductQuestionsUseCaseResponse> {
        const product = await this.productsRepository.findById(productId)

        if (!product) {
            return left(new ResourceNotFoundError())
        }

        const questions = await this.questionsRepository.findManyQuestionsByProductId(productId, { page })

        return right({
            questions
        })
    }
}