import { type Either, left, right } from "#src/core/either.ts";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { PendingActionAlreadyResolvedError } from "#src/core/errors/pending-action-already-resolved-error.ts";
import { PendingActionExpiredError } from "#src/core/errors/pending-action-expired-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { ChatMessage } from "../../enterprise/entities/chat-message.ts";
import type { PendingAction } from "../../enterprise/entities/pending-action.ts";
import type { ProductCatalogGateway } from "../gateways/product-catalog-gateway.ts";
import type {
  CartSnapshot,
  ShoppingCartGateway,
} from "../gateways/shopping-cart-gateway.ts";
import type { ChatMessageRepository } from "../repo/chat-message-repository.ts";
import type { PendingActionRepository } from "../repo/pending-action-repository.ts";

export interface ConfirmPendingActionUseCaseRequest {
  actionId: string;
  userId: string;
}

export type ConfirmPendingActionUseCaseResponse = Either<
  | ResourceNotFoundError
  | ForbiddenError
  | PendingActionExpiredError
  | PendingActionAlreadyResolvedError
  | InsufficientStockError
  | UserNotAllowedError,
  {
    action: PendingAction;
    cart: CartSnapshot | null;
  }
>;

export class ConfirmPendingActionUseCase {
  private pendingActionRepository: PendingActionRepository;
  private chatMessageRepository: ChatMessageRepository;
  private productCatalogGateway: ProductCatalogGateway;
  private shoppingCartGateway: ShoppingCartGateway;

  constructor(
    pendingActionRepository: PendingActionRepository,
    chatMessageRepository: ChatMessageRepository,
    productCatalogGateway: ProductCatalogGateway,
    shoppingCartGateway: ShoppingCartGateway,
  ) {
    this.pendingActionRepository = pendingActionRepository;
    this.chatMessageRepository = chatMessageRepository;
    this.productCatalogGateway = productCatalogGateway;
    this.shoppingCartGateway = shoppingCartGateway;
  }

  async execute({
    actionId,
    userId,
  }: ConfirmPendingActionUseCaseRequest): Promise<ConfirmPendingActionUseCaseResponse> {
    const action = await this.pendingActionRepository.findById(actionId);

    if (!action) {
      return left(new ResourceNotFoundError());
    }

    if (action.userId.toString() !== userId) {
      return left(new ForbiddenError());
    }

    const now = new Date();

    if (!action.isPending()) {
      if (action.status === "EXPIRED") {
        return left(new PendingActionExpiredError());
      }
      return left(new PendingActionAlreadyResolvedError());
    }

    if (action.isExpired(now)) {
      action.markExpired(now);
      await this.pendingActionRepository.save(action);
      return left(new PendingActionExpiredError());
    }

    let latestCart: CartSnapshot | null = null;

    if (action.type === "ADD_TO_CART") {
      // Pré-validação de todos os itens antes de aplicar para evitar adição parcial inconsistente
      const currentCart = await this.shoppingCartGateway.getCart(userId);
      const accumulatedQty = new Map<string, number>();

      for (const item of action.payload.items) {
        const product = await this.productCatalogGateway.findById(
          item.productId,
        );

        if (!product) {
          return left(new ResourceNotFoundError());
        }

        const inCartQty =
          currentCart?.items.find((c) => c.productId === item.productId)
            ?.quantity ?? 0;
        const batchQty =
          (accumulatedQty.get(item.productId) ?? 0) + item.quantity;
        accumulatedQty.set(item.productId, batchQty);

        if (inCartQty + batchQty > product.stock) {
          return left(new InsufficientStockError(product.stock));
        }
      }

      for (const item of action.payload.items) {
        const result = await this.shoppingCartGateway.addProduct({
          userId,
          productId: item.productId,
          quantity: item.quantity,
        });

        if (result.isLeft()) {
          return left(result.value);
        }

        latestCart = result.value.cart;
      }
    } else if (action.type === "REMOVE_FROM_CART") {
      const currentCart = await this.shoppingCartGateway.getCart(userId);

      if (!currentCart) {
        return left(new ResourceNotFoundError());
      }

      for (const item of action.payload.items) {
        const result = await this.shoppingCartGateway.removeProduct({
          userId,
          productId: item.productId,
        });

        if (result.isLeft()) {
          return left(result.value);
        }
      }

      latestCart = await this.shoppingCartGateway.getCart(userId);
    }

    action.confirm(now);
    await this.pendingActionRepository.save(action);

    const itemsSummary = action.payload.items
      .map((item) => `${item.quantity}x ${item.productName}`)
      .join(", ");

    const systemContent =
      action.type === "ADD_TO_CART"
        ? `Ação confirmada pelo cliente: adicionados ao carrinho (${itemsSummary}).`
        : `Ação confirmada pelo cliente: removidos do carrinho (${itemsSummary}).`;

    await this.chatMessageRepository.create(
      ChatMessage.create({
        sessionId: action.sessionId,
        role: "SYSTEM",
        content: systemContent,
      }),
    );

    return right({
      action,
      cart: latestCart,
    });
  }
}
