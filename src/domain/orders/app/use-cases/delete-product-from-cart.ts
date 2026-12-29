import type { CartRepository } from "../repo/cart-repository.ts";
import { type Either, left, right } from "#src/core/either.ts";
import type { UserGateway } from "../gateways/user-gateway.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";

interface DeleteProductFromCartUseCaseRequest {
    productId: string
    userId: string
}

type DeleteProductFromCartUseCaseResponse = Either<ResourceNotFoundError, {}>

export class DeleteProductFromCartUseCase {
    private userGateway: UserGateway;
    private cartRepository: CartRepository;

    constructor(
        userGateway: UserGateway,
        cartRepository: CartRepository) {
      this.userGateway = userGateway;
      this.cartRepository = cartRepository;
    }

    async execute({
        userId,
        productId
    }: DeleteProductFromCartUseCaseRequest): Promise<DeleteProductFromCartUseCaseResponse> {
        const user = await this.userGateway.findById(userId)

        if (!user) {
            return left(new ResourceNotFoundError())
        }

        const cart = await this.cartRepository.findByExistingCart(user.id)

        if (!cart) {
            return left(new ResourceNotFoundError())
        }

        cart.removeItem(productId)
        await this.cartRepository.save(cart)

        return right({})
    }
}