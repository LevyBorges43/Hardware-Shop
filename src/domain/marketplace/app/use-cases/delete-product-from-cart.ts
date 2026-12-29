import type { CartRepository } from "../repo/cart-repository.ts";
import { type Either, left, right } from "#src/core/either.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";

interface DeleteProductFromCartUseCaseRequest {
    productId: string
    userId: string
}

type DeleteProductFromCartUseCaseResponse = Either<ResourceNotFoundError, {}>

export class DeleteProductFromCartUseCase {
    private usersRepository: UsersRepository;
    private cartRepository: CartRepository;

    constructor(
        usersRepository: UsersRepository,
        cartRepository: CartRepository) {
      this.usersRepository = usersRepository;
      this.cartRepository = cartRepository;
    }

    async execute({
        userId,
        productId
    }: DeleteProductFromCartUseCaseRequest): Promise<DeleteProductFromCartUseCaseResponse> {
        const user = await this.usersRepository.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        const cart = await this.cartRepository.findByExistingCart(user.id.toString())

        if (!cart) {
            return left(new ResourceNotFoundError())
        }

        cart.removeItem(productId)
        await this.cartRepository.save(cart)

        return right({})
    }
}