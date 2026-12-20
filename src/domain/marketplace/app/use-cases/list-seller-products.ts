import { Product } from "../../enterprise/entities/product";
import { ProductRepository } from "../repo/product-repository";
import { UsersRepository } from "../repo/users-repository";
import { Either, left, right } from "@/core/either";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { UserNotAllowedError } from "@/core/errors/user-not-allowed-error";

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
    constructor(
        private usersRepository: UsersRepository,
        private productsRepository: ProductRepository
    ) { }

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
