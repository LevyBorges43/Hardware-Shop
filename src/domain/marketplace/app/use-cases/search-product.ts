import type { ProductRepository } from "../repo/product-repository.ts";
import { type Either, right } from "#src/core/either.ts";
import { Product } from "../../enterprise/entities/product.ts";

interface SearchProductUseCaseRequest {
    query: string
}

type SearchProductUseCaseResponse = Either<null, {
    product: Product[] | null
}>

export class SearchProductUseCase {
    private productsRepository: ProductRepository;

    constructor(productsRepository: ProductRepository) {
      this.productsRepository = productsRepository;
    }

    async execute({
        query
    }: SearchProductUseCaseRequest): Promise<SearchProductUseCaseResponse> {
        const product = await this.productsRepository.searchProduct((query))

        return right({
            product
        })

    }
}