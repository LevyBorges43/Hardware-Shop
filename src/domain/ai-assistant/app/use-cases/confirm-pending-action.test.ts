import { beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { PendingActionAlreadyResolvedError } from "#src/core/errors/pending-action-already-resolved-error.ts";
import { PendingActionExpiredError } from "#src/core/errors/pending-action-expired-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { AddProductToCartUseCase } from "#src/domain/orders/app/use-cases/add-prodcut-to-cart.ts";
import { DeleteProductFromCartUseCase } from "#src/domain/orders/app/use-cases/delete-product-from-cart.ts";
import { GetUserProductCartUseCase } from "#src/domain/orders/app/use-cases/get-user-product-cart.ts";
import { AiProductCatalogAdapter } from "#src/infra/adapters/ai-product-catalog-adapter.ts";
import { AiShoppingCartAdapter } from "#src/infra/adapters/ai-shopping-cart-adapter.ts";
import { OrdersUsersRepositoryAdapter } from "#src/infra/adapters/orders-users-repository-adapter.ts";
import { ProductRepositoryAdapter } from "#src/infra/adapters/product-repository-adapter.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { makeUser } from "#test/factories/makeUser.ts";
import { InMemoryCartRepository } from "#test/repo/in-memory-cart-repository.ts";
import { InMemoryChatMessageRepository } from "#test/repo/in-memory-chat-message-repository.ts";
import { InMemoryPendingActionRepository } from "#test/repo/in-memory-pending-action-repository.ts";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { InMemoryUsersRepository } from "#test/repo/in-memory-users-repository.ts";
import { PendingAction } from "../../enterprise/entities/pending-action.ts";
import { ConfirmPendingActionUseCase } from "./confirm-pending-action.ts";

let pendingActionRepository: InMemoryPendingActionRepository;
let chatMessageRepository: InMemoryChatMessageRepository;
let productsRepository: InMemoryProductsRepository;
let cartRepository: InMemoryCartRepository;
let usersRepository: InMemoryUsersRepository;
let addProductToCartUseCase: AddProductToCartUseCase;
let sut: ConfirmPendingActionUseCase;

describe("ConfirmPendingActionUseCase", () => {
  beforeEach(() => {
    pendingActionRepository = new InMemoryPendingActionRepository();
    chatMessageRepository = new InMemoryChatMessageRepository();
    productsRepository = new InMemoryProductsRepository();
    cartRepository = new InMemoryCartRepository();
    usersRepository = new InMemoryUsersRepository();

    addProductToCartUseCase = new AddProductToCartUseCase(
      cartRepository,
      new ProductRepositoryAdapter(productsRepository),
    );

    const productCatalogGateway = new AiProductCatalogAdapter(
      productsRepository,
    );
    const shoppingCartGateway = new AiShoppingCartAdapter(
      new GetUserProductCartUseCase(cartRepository),
      addProductToCartUseCase,
      new DeleteProductFromCartUseCase(
        new OrdersUsersRepositoryAdapter(usersRepository),
        cartRepository,
      ),
    );

    sut = new ConfirmPendingActionUseCase(
      pendingActionRepository,
      chatMessageRepository,
      productCatalogGateway,
      shoppingCartGateway,
    );
  });

  it("should add all PC build items to the cart in batch on confirmation", async () => {
    const cpu = makeProduct({ name: "Ryzen 5 5600", price: 75000, stock: 5 });
    const gpu = makeProduct({ name: "RTX 4060", price: 185000, stock: 3 });
    const ram = makeProduct({
      name: "RAM 16GB DDR4",
      price: 25000,
      stock: 10,
    });
    await productsRepository.create(cpu);
    await productsRepository.create(gpu);
    await productsRepository.create(ram);

    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "PC Gamer Custo-Benefício",
      payload: {
        items: [
          {
            productId: cpu.id.toString(),
            productName: cpu.name,
            quantity: 1,
            unitPrice: cpu.price,
          },
          {
            productId: gpu.id.toString(),
            productName: gpu.name,
            quantity: 1,
            unitPrice: gpu.price,
          },
          {
            productId: ram.id.toString(),
            productName: ram.name,
            quantity: 2,
            unitPrice: ram.price,
          },
        ],
        totalValue: 75000 + 185000 + 50000,
      },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "user-1",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.action.status).toBe("CONFIRMED");
      expect(result.value.action.resolvedAt).toBeInstanceOf(Date);
      expect(result.value.cart).not.toBeNull();
      expect(result.value.cart!.items).toHaveLength(3);
      expect(result.value.cart!.totalQuantity).toBe(4);
      expect(result.value.cart!.totalValue).toBe(310000);
      expect(chatMessageRepository.items).toHaveLength(1);
      expect(chatMessageRepository.items[0].role).toBe("SYSTEM");
    }
  });

  it("should remove multiple items from the cart in batch on confirmation", async () => {
    const user = await makeUser();
    await usersRepository.create(user);

    const gpu = makeProduct({ name: "RTX 4060", price: 185000, stock: 3 });
    const ram = makeProduct({ name: "RAM 16GB", price: 25000, stock: 10 });
    await productsRepository.create(gpu);
    await productsRepository.create(ram);

    await addProductToCartUseCase.execute({
      userId: user.id.toString(),
      productId: gpu.id.toString(),
      quantity: 1,
    });
    await addProductToCartUseCase.execute({
      userId: user.id.toString(),
      productId: ram.id.toString(),
      quantity: 1,
    });

    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: user.id,
      type: "REMOVE_FROM_CART",
      summary: "Remover GPU e RAM",
      payload: {
        items: [
          {
            productId: gpu.id.toString(),
            productName: gpu.name,
            quantity: 1,
            unitPrice: gpu.price,
          },
          {
            productId: ram.id.toString(),
            productName: ram.name,
            quantity: 1,
            unitPrice: ram.price,
          },
        ],
        totalValue: 210000,
      },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: user.id.toString(),
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.action.status).toBe("CONFIRMED");
      expect(result.value.cart?.items).toHaveLength(0);
    }
  });

  it("should avoid partial cart additions if one item in the batch lacks stock", async () => {
    const cpu = makeProduct({ name: "Ryzen 5 5600", price: 75000, stock: 5 });
    const gpu = makeProduct({ name: "RTX 4060", price: 185000, stock: 0 });
    await productsRepository.create(cpu);
    await productsRepository.create(gpu);

    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "Build parcial sem estoque",
      payload: {
        items: [
          {
            productId: cpu.id.toString(),
            productName: cpu.name,
            quantity: 1,
            unitPrice: cpu.price,
          },
          {
            productId: gpu.id.toString(),
            productName: gpu.name,
            quantity: 1,
            unitPrice: gpu.price,
          },
        ],
        totalValue: 260000,
      },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "user-1",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(InsufficientStockError);
    }
    // Nenhum item foi adicionado parcialmente ao carrinho
    expect(cartRepository.carts).toHaveLength(0);
  });

  it("should return ForbiddenError (403) when confirmed by another user", async () => {
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-owner"),
      type: "ADD_TO_CART",
      summary: "Ação privada",
      payload: { items: [], totalValue: 0 },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "attacker-user",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(ForbiddenError);
    }
  });

  it("should return PendingActionExpiredError (410) when action is expired", async () => {
    const pastDate = new Date(Date.now() - 60_000);
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "Ação expirada",
      payload: { items: [], totalValue: 0 },
      expiresAt: pastDate,
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "user-1",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(PendingActionExpiredError);
    }
    expect(action.status).toBe("EXPIRED");
  });

  it("should return PendingActionAlreadyResolvedError (409) when action was already confirmed or canceled", async () => {
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "Ação já resolvida",
      status: "CONFIRMED",
      payload: { items: [], totalValue: 0 },
    });
    await pendingActionRepository.create(action);

    const result = await sut.execute({
      actionId: action.id.toString(),
      userId: "user-1",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(PendingActionAlreadyResolvedError);
    }
  });
});
