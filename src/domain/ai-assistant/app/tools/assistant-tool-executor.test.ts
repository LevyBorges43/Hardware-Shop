import { beforeEach, describe, expect, it } from "vitest";
import { AddProductToCartUseCase } from "#src/domain/orders/app/use-cases/add-prodcut-to-cart.ts";
import { DeleteProductFromCartUseCase } from "#src/domain/orders/app/use-cases/delete-product-from-cart.ts";
import { GetUserProductCartUseCase } from "#src/domain/orders/app/use-cases/get-user-product-cart.ts";
import { AiProductCatalogAdapter } from "#src/infra/adapters/ai-product-catalog-adapter.ts";
import { AiShoppingCartAdapter } from "#src/infra/adapters/ai-shopping-cart-adapter.ts";
import { OrdersUsersRepositoryAdapter } from "#src/infra/adapters/orders-users-repository-adapter.ts";
import { ProductRepositoryAdapter } from "#src/infra/adapters/product-repository-adapter.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { InMemoryCartRepository } from "#test/repo/in-memory-cart-repository.ts";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { InMemoryUsersRepository } from "#test/repo/in-memory-users-repository.ts";
import { PendingActionProposalAccumulator } from "../../enterprise/services/pending-action-proposal-accumulator.ts";
import type { AssistantTool } from "./assistant-tool.ts";
import {
  AssistantToolExecutor,
  createDefaultAssistantTools,
} from "./assistant-tool-executor.ts";

let productsRepository: InMemoryProductsRepository;
let cartRepository: InMemoryCartRepository;
let usersRepository: InMemoryUsersRepository;
let shoppingCartGateway: AiShoppingCartAdapter;
let sut: AssistantToolExecutor;

describe("AssistantToolExecutor", () => {
  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    cartRepository = new InMemoryCartRepository();
    usersRepository = new InMemoryUsersRepository();

    const productCatalogGateway = new AiProductCatalogAdapter(
      productsRepository,
    );
    shoppingCartGateway = new AiShoppingCartAdapter(
      new GetUserProductCartUseCase(cartRepository),
      new AddProductToCartUseCase(
        cartRepository,
        new ProductRepositoryAdapter(productsRepository),
      ),
      new DeleteProductFromCartUseCase(
        new OrdersUsersRepositoryAdapter(usersRepository),
        cartRepository,
      ),
    );

    sut = new AssistantToolExecutor(
      createDefaultAssistantTools(productCatalogGateway, shoppingCartGateway),
    );
  });

  it("should return an error payload for invalid JSON arguments", async () => {
    const message = await sut.execute(
      { id: "call-1", name: "search_products", arguments: "{invalid-json" },
      {
        userId: "user-1",
        proposalAccumulator: new PendingActionProposalAccumulator(),
      },
    );

    expect(message.role).toBe("tool");
    if (message.role === "tool") {
      expect(JSON.parse(message.content)).toEqual({
        error: "Invalid JSON arguments for tool call.",
      });
    }
  });

  it("should return an error payload for an unknown tool", async () => {
    const message = await sut.execute(
      { id: "call-2", name: "non_existent_tool", arguments: "{}" },
      {
        userId: "user-1",
        proposalAccumulator: new PendingActionProposalAccumulator(),
      },
    );

    expect(message.role).toBe("tool");
    if (message.role === "tool") {
      expect(JSON.parse(message.content)).toEqual({
        error: "Unknown tool: non_existent_tool",
      });
    }
  });

  it("should execute get_cart and return empty cart when user has no cart", async () => {
    const message = await sut.execute(
      { id: "call-3", name: "get_cart", arguments: "{}" },
      {
        userId: "user-1",
        proposalAccumulator: new PendingActionProposalAccumulator(),
      },
    );

    expect(message.role).toBe("tool");
    if (message.role === "tool") {
      expect(JSON.parse(message.content)).toEqual({
        items: [],
        totalQuantity: 0,
        totalValue: 0,
      });
    }
  });

  it("should execute propose_remove_from_cart for items currently in the user cart", async () => {
    const product = makeProduct({
      name: "Fonte 650W",
      category: "Fonte",
      price: 38000,
      stock: 5,
    });
    await productsRepository.create(product);
    await shoppingCartGateway.addProduct({
      userId: "user-1",
      productId: product.id.toString(),
      quantity: 1,
    });

    const accumulator = new PendingActionProposalAccumulator();
    const message = await sut.execute(
      {
        id: "call-4",
        name: "propose_remove_from_cart",
        arguments: JSON.stringify({
          items: [
            { productId: product.id.toString() },
            { productId: "not-in-cart" },
          ],
          reason: "Remover fonte antiga",
        }),
      },
      {
        userId: "user-1",
        proposalAccumulator: accumulator,
      },
    );

    expect(message.role).toBe("tool");
    if (message.role === "tool") {
      const parsed = JSON.parse(message.content);
      expect(parsed.status).toBe("proposed_for_user_confirmation");
      expect(parsed.proposedItems).toHaveLength(1);
      expect(parsed.proposedItems[0].productId).toBe(product.id.toString());
      expect(parsed.rejectedItems).toEqual([
        {
          productId: "not-in-cart",
          reason: "Product is not currently in the user's cart.",
        },
      ]);
    }
  });

  it("should support registering custom tools without modifying the executor (OCP)", async () => {
    const customTool: AssistantTool = {
      name: "ping_store",
      async execute(args) {
        return { pong: args.value ?? "ok" };
      },
    };
    const executor = new AssistantToolExecutor([customTool]);

    const message = await executor.execute(
      {
        id: "call-custom",
        name: "ping_store",
        arguments: JSON.stringify({ value: "hardware-shop" }),
      },
      {
        userId: "user-1",
        proposalAccumulator: new PendingActionProposalAccumulator(),
      },
    );

    expect(message.role).toBe("tool");
    if (message.role === "tool") {
      expect(JSON.parse(message.content)).toEqual({ pong: "hardware-shop" });
    }
  });
});
