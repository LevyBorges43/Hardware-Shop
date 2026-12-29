import { type Either, right } from "#src/core/either.ts"
import { Product } from "../../enterprise/entities/product.ts"
import type { ProductRepository } from "../repo/product-repository.ts"

interface ListProductsUseCaseRequest {
    page: number
}

type ListProductsUseCaseResponse = Either<null, {
    products: Product[]
}>

export class ListProductsUseCase {
    private productsRepository: ProductRepository;

    constructor(
        productsRepository: ProductRepository
    ) {
      this.productsRepository = productsRepository;
    }

    async execute({
        page
    }: ListProductsUseCaseRequest): Promise<ListProductsUseCaseResponse> {
        const products = await this.productsRepository.findManyProducts({
            page
        })

        return right({
            products
        })
    }
}