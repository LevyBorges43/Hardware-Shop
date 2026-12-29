import { Product } from "../../enterprise/entities/product.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import type { UserGateway } from "../gateways/user-gateway.ts";
import { type Either, left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";

interface ListSellerPoductsUseCaseRequest {
    userId: string;
    page: number
}

type ListSellerPoductsUseCaseResponse = Either<
    ResourceNotFoundError | UserNotAllowedError,
    {
        products: Product[] | null
    }
>

export class ListSellerPoductsUseCase {
    private userGateway: UserGateway;
    private productsRepository: ProductRepository;

    constructor(
        userGateway: UserGateway,
        productsRepository: ProductRepository
    ) {
      this.userGateway = userGateway;
      this.productsRepository = productsRepository;
    }

    async execute({
        page,
        userId
    }: ListSellerPoductsUseCaseRequest): Promise<ListSellerPoductsUseCaseResponse> {
        const user = await this.userGateway.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        if (!user.isSeller) {
            return left(new UserNotAllowedError())
        }

        const products = await this.productsRepository.findManyProductsBySellerId(userId, { page })

        return right({
            products
        })
    }
}
