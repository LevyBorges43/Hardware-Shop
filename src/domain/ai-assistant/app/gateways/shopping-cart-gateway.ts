import type { Either } from "#src/core/either.ts";
import type { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import type { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import type { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";

export interface CartSnapshotItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface CartSnapshot {
  id: string;
  items: CartSnapshotItem[];
  totalQuantity: number;
  totalValue: number;
}

export interface ShoppingCartGateway {
  getCart(userId: string): Promise<CartSnapshot | null>;
  addProduct(input: {
    userId: string;
    productId: string;
    quantity: number;
  }): Promise<
    Either<
      ResourceNotFoundError | InsufficientStockError | UserNotAllowedError,
      { cart: CartSnapshot }
    >
  >;
  removeProduct(input: {
    userId: string;
    productId: string;
  }): Promise<Either<ResourceNotFoundError, Record<string, never>>>;
}
