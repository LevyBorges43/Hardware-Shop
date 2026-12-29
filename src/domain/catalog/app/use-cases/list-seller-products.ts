import { Product } from "../../enterprise/entities/product.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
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
    private usersRepository: UsersRepository;
    private productsRepository: ProductRepository;

    constructor(
        usersRepository: UsersRepository,
        productsRepository: ProductRepository
    ) {
      this.usersRepository = usersRepository;
      this.productsRepository = productsRepository;
    }

    async execute({
        page,
        userId
    }: ListSellerPoductsUseCaseRequest): Promise<ListSellerPoductsUseCaseResponse> {
        const user = await this.usersRepository.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        if (user.role.value !== 'Seller') {
            return left(new UserNotAllowedError())
        }

        const products = await this.productsRepository.findManyProductsBySellerId(userId, { page })

        return right({
            products
        })
    }
}
