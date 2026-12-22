import { type Either, left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { Cart } from "../../enterprise/entities/cart.ts";
import type { CartRepository } from "../repo/cart-repository.ts";

interface GetUserProductCartUseCaseRequest {
  userId: string;
}

type GetUserProductCartUseCaseResponse = Either<
  ResourceNotFoundError,
  { cart: Cart }
>;

export class GetUserProductCartUseCase {
  private cartRepository: CartRepository;

  constructor(cartRepository: CartRepository) {
    this.cartRepository = cartRepository;
  }

  async execute({
    userId,
  }: GetUserProductCartUseCaseRequest): Promise<GetUserProductCartUseCaseResponse> {
    const cart = await this.cartRepository.findByExistingCart(userId);

    if (!cart) {
      return left(new ResourceNotFoundError());
    }

    return right({ cart });
  }
}
