import { type Either, left, right } from "#src/core/either.ts";
import type { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import type { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import type {
  CartSnapshot,
  ShoppingCartGateway,
} from "#src/domain/ai-assistant/app/gateways/shopping-cart-gateway.ts";
import type { AddProductToCartUseCase } from "#src/domain/orders/app/use-cases/add-prodcut-to-cart.ts";
import type { DeleteProductFromCartUseCase } from "#src/domain/orders/app/use-cases/delete-product-from-cart.ts";
import type { GetUserProductCartUseCase } from "#src/domain/orders/app/use-cases/get-user-product-cart.ts";
import type { Cart } from "#src/domain/orders/enterprise/entities/cart.ts";

function toCartSnapshot(cart: Cart): CartSnapshot {
  return {
    id: cart.id.toString(),
    items: cart.items.getItems().map((item) => ({
      productId: item.productId.toString(),
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    })),
    totalQuantity: cart.getTotalQuantity,
    totalValue: cart.totalValue,
  };
}

export class AiShoppingCartAdapter implements ShoppingCartGateway {
  private getUserProductCartUseCase: GetUserProductCartUseCase;
  private addProductToCartUseCase: AddProductToCartUseCase;
  private deleteProductFromCartUseCase: DeleteProductFromCartUseCase;

  constructor(
    getUserProductCartUseCase: GetUserProductCartUseCase,
    addProductToCartUseCase: AddProductToCartUseCase,
    deleteProductFromCartUseCase: DeleteProductFromCartUseCase,
  ) {
    this.getUserProductCartUseCase = getUserProductCartUseCase;
    this.addProductToCartUseCase = addProductToCartUseCase;
    this.deleteProductFromCartUseCase = deleteProductFromCartUseCase;
  }

  async getCart(userId: string): Promise<CartSnapshot | null> {
    const result = await this.getUserProductCartUseCase.execute({ userId });
    if (result.isLeft()) {
      return null;
    }

    return toCartSnapshot(result.value.cart);
  }

  async addProduct(input: {
    userId: string;
    productId: string;
    quantity: number;
  }): Promise<
    Either<
      ResourceNotFoundError | InsufficientStockError | UserNotAllowedError,
      { cart: CartSnapshot }
    >
  > {
    const result = await this.addProductToCartUseCase.execute(input);
    if (result.isLeft()) {
      return left(result.value);
    }

    return right({
      cart: toCartSnapshot(result.value.cart),
    });
  }

  async removeProduct(input: {
    userId: string;
    productId: string;
  }): Promise<Either<ResourceNotFoundError, Record<string, never>>> {
    return this.deleteProductFromCartUseCase.execute(input);
  }
}
