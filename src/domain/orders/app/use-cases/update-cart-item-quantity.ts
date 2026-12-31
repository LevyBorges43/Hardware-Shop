import { type Either, left, right } from "#src/core/either.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { Cart } from "../../enterprise/entities/cart.ts";
import type { ProductGateway } from "../gateways/product-gateway.ts";
import type { CartRepository } from "../repo/cart-repository.ts";

interface UpdateCartItemQuantityUseCaseRequest {
  userId: string;
  productId: string;
  quantity: number;
}

type UpdateCartItemQuantityUseCaseResponse = Either<
  ResourceNotFoundError | InsufficientStockError,
  { cart: Cart }
>;

export class UpdateCartItemQuantityUseCase {
  private cartRepository: CartRepository;
  private productGateway: ProductGateway;

  constructor(cartRepository: CartRepository, productGateway: ProductGateway) {
    this.cartRepository = cartRepository;
    this.productGateway = productGateway;
  }

  async execute({
    userId,
    productId,
    quantity,
  }: UpdateCartItemQuantityUseCaseRequest): Promise<UpdateCartItemQuantityUseCaseResponse> {
    const cart = await this.cartRepository.findByExistingCart(userId);

    if (!cart) {
      return left(new ResourceNotFoundError());
    }

    const existingItem = cart.items
      .getItems()
      .find((item) => item.productId.toString() === productId);

    if (!existingItem) {
      return left(new ResourceNotFoundError());
    }

    if (quantity <= 0) {
      cart.updateItemQuantity(productId, 0);
      await this.cartRepository.save(cart);

      return right({ cart });
    }

    const product = await this.productGateway.findById(productId);

    if (!product) {
      return left(new ResourceNotFoundError());
    }

    if (quantity > product.stock) {
      return left(new InsufficientStockError(product.stock));
    }

    cart.updateItemQuantity(productId, quantity, product.price);
    await this.cartRepository.save(cart);

    return right({ cart });
  }
}
