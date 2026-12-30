import { beforeEach, describe, expect, it } from "vitest";
import { AiNotConfiguredError } from "#src/core/errors/ai-not-configured-error.ts";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { AddProductToCartUseCase } from "#src/domain/orders/app/use-cases/add-prodcut-to-cart.ts";
import { DeleteProductFromCartUseCase } from "#src/domain/orders/app/use-cases/delete-product-from-cart.ts";
import { GetUserProductCartUseCase } from "#src/domain/orders/app/use-cases/get-user-product-cart.ts";
import { AiProductCatalogAdapter } from "#src/infra/adapters/ai-product-catalog-adapter.ts";
import { AiShoppingCartAdapter } from "#src/infra/adapters/ai-shopping-cart-adapter.ts";
import { OrdersUsersRepositoryAdapter } from "#src/infra/adapters/orders-users-repository-adapter.ts";
import { ProductRepositoryAdapter } from "#src/infra/adapters/product-repository-adapter.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { FakeLlmProvider } from "#test/repo/fake-llm-provider.ts";
import { FakeSecretCipher } from "#test/repo/fake-secret-cipher.ts";
import { InMemoryAiConfigRepository } from "#test/repo/in-memory-ai-config-repository.ts";
import { InMemoryCartRepository } from "#test/repo/in-memory-cart-repository.ts";
import { InMemoryChatMessageRepository } from "#test/repo/in-memory-chat-message-repository.ts";
import { InMemoryChatSessionRepository } from "#test/repo/in-memory-chat-session-repository.ts";
import { InMemoryPendingActionRepository } from "#test/repo/in-memory-pending-action-repository.ts";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { InMemoryUsersRepository } from "#test/repo/in-memory-users-repository.ts";
import { AiConfig } from "../../enterprise/entities/ai-config.ts";
import { ChatSession } from "../../enterprise/entities/chat-session.ts";
import { AiConfigResolver } from "../services/ai-config-resolver.ts";
import { AssistantConversationRunner } from "../services/assistant-conversation-runner.ts";
import {
  AssistantToolExecutor,
  createDefaultAssistantTools,
} from "../tools/assistant-tool-executor.ts";
import { SendChatMessageUseCase } from "./send-chat-message.ts";

let aiConfigRepository: InMemoryAiConfigRepository;
let chatSessionRepository: InMemoryChatSessionRepository;
let chatMessageRepository: InMemoryChatMessageRepository;
let pendingActionRepository: InMemoryPendingActionRepository;
let productsRepository: InMemoryProductsRepository;
let cartRepository: InMemoryCartRepository;
let usersRepository: InMemoryUsersRepository;
let secretCipher: FakeSecretCipher;
let llmProvider: FakeLlmProvider;
let sut: SendChatMessageUseCase;

describe("SendChatMessageUseCase", () => {
  beforeEach(async () => {
    aiConfigRepository = new InMemoryAiConfigRepository();
    chatSessionRepository = new InMemoryChatSessionRepository();
    chatMessageRepository = new InMemoryChatMessageRepository();
    pendingActionRepository = new InMemoryPendingActionRepository();
    productsRepository = new InMemoryProductsRepository();
    cartRepository = new InMemoryCartRepository();
    usersRepository = new InMemoryUsersRepository();
    secretCipher = new FakeSecretCipher();
    llmProvider = new FakeLlmProvider();

    const productCatalogGateway = new AiProductCatalogAdapter(
      productsRepository,
    );
    const shoppingCartGateway = new AiShoppingCartAdapter(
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

    const aiConfigResolver = new AiConfigResolver(
      aiConfigRepository,
      secretCipher,
    );
    const toolExecutor = new AssistantToolExecutor(
      createDefaultAssistantTools(productCatalogGateway, shoppingCartGateway),
    );
    const conversationRunner = new AssistantConversationRunner(
      llmProvider,
      toolExecutor,
    );

    sut = new SendChatMessageUseCase(
      chatSessionRepository,
      chatMessageRepository,
      pendingActionRepository,
      aiConfigResolver,
      conversationRunner,
    );

    await aiConfigRepository.save(
      AiConfig.create({
        provider: "deepseek",
        baseUrl: "https://api.deepseek.com",
        model: "deepseek-chat",
        encryptedApiKey: secretCipher.encrypt("sk-test-1234"),
        isActive: true,
        updatedById: new UniqueEntityId("admin-1"),
      }),
    );
  });

  it("should answer a simple question without calling any tools", async () => {
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-1"),
    });
    await chatSessionRepository.create(session);

    llmProvider.enqueueResponse({
      content: "A memória DDR5 oferece maior largura de banda que a DDR4.",
      toolCalls: [],
    });

    const result = await sut.execute({
      sessionId: session.id.toString(),
      userId: "user-1",
      content: "Qual a diferença entre DDR4 e DDR5?",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.message.content).toContain("DDR5");
      expect(result.value.pendingAction).toBeNull();
      expect(chatMessageRepository.items).toHaveLength(2);
      expect(llmProvider.calls).toHaveLength(1);
    }
  });

  it("should automatically execute read tools (search_products price_asc + get_product_details)", async () => {
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-1"),
    });
    await chatSessionRepository.create(session);

    const expensiveGpu = makeProduct({
      name: "RTX 4070 Super",
      category: "GPU",
      price: 420000,
      stock: 4,
      specs: { vram: "12GB", tdp: 220 },
    });
    const budgetGpu = makeProduct({
      name: "RTX 4060 Ventus",
      category: "GPU",
      price: 189900,
      stock: 8,
      specs: { vram: "8GB", tdp: 115 },
    });
    await productsRepository.create(expensiveGpu);
    await productsRepository.create(budgetGpu);

    llmProvider.enqueueResponse({
      content: null,
      toolCalls: [
        {
          id: "call-1",
          name: "search_products",
          arguments: JSON.stringify({
            query: "RTX",
            category: "GPU",
            inStockOnly: true,
            sortBy: "price_asc",
          }),
        },
      ],
    });

    llmProvider.enqueueResponse({
      content: null,
      toolCalls: [
        {
          id: "call-2",
          name: "get_product_details",
          arguments: JSON.stringify({
            productId: budgetGpu.id.toString(),
          }),
        },
      ],
    });

    llmProvider.enqueueResponse({
      content:
        "A RTX mais custo-benefício em estoque é a RTX 4060 Ventus (8GB VRAM, TDP 115W) por R$ 1.899,00.",
      toolCalls: [],
    });

    const result = await sut.execute({
      sessionId: session.id.toString(),
      userId: "user-1",
      content: "Qual a placa RTX mais barata e qual o TDP dela?",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.message.content).toContain("RTX 4060 Ventus");
      expect(result.value.pendingAction).toBeNull();
      expect(llmProvider.calls).toHaveLength(3);

      // Confirma que search_products devolveu ordenado por price_asc
      const secondCallMessages = llmProvider.calls[1].messages;
      const searchToolMsg = secondCallMessages.find(
        (m) => m.role === "tool" && m.name === "search_products",
      );
      expect(searchToolMsg).toBeDefined();
      if (searchToolMsg && searchToolMsg.role === "tool") {
        const parsed = JSON.parse(searchToolMsg.content);
        expect(parsed.products[0].name).toBe("RTX 4060 Ventus");
        expect(parsed.products[1].name).toBe("RTX 4070 Super");
      }
    }
  });

  it("should consolidate multiple propose_add_to_cart calls for a PC build into ONE PendingAction with real DB prices", async () => {
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-1"),
    });
    await chatSessionRepository.create(session);

    const cpu = makeProduct({
      name: "Ryzen 5 5600",
      category: "CPU",
      price: 75000,
      stock: 5,
      specs: { socket: "AM4", tdp: 65 },
    });
    const mobo = makeProduct({
      name: "Placa-Mãe B550M",
      category: "Placa-Mãe",
      price: 62000,
      stock: 3,
      specs: { socket: "AM4", ramType: "DDR4" },
    });
    const gpu = makeProduct({
      name: "RTX 4060 8GB",
      category: "GPU",
      price: 185000,
      stock: 4,
      specs: { vram: "8GB", tdp: 115 },
    });

    await productsRepository.create(cpu);
    await productsRepository.create(mobo);
    await productsRepository.create(gpu);

    // Simula o modelo emitindo duas chamadas separadas de propose_add_to_cart no mesmo turno
    llmProvider.enqueueResponse({
      content: null,
      toolCalls: [
        {
          id: "call-add-1",
          name: "propose_add_to_cart",
          arguments: JSON.stringify({
            items: [
              { productId: cpu.id.toString(), quantity: 1 },
              { productId: mobo.id.toString(), quantity: 1 },
            ],
            reason: "Kit CPU + Placa-Mãe AM4",
          }),
        },
        {
          id: "call-add-2",
          name: "propose_add_to_cart",
          arguments: JSON.stringify({
            items: [{ productId: gpu.id.toString(), quantity: 1 }],
            reason: "GPU RTX custo-benefício",
          }),
        },
      ],
    });

    llmProvider.enqueueResponse({
      content:
        "Montei sua build com Ryzen 5 5600, B550M e RTX 4060. Confirme para adicionar tudo ao carrinho!",
      toolCalls: [],
    });

    const result = await sut.execute({
      sessionId: session.id.toString(),
      userId: "user-1",
      content: "Monte um PC gamer custo-benefício com RTX",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(pendingActionRepository.items).toHaveLength(1);
      const pending = result.value.pendingAction;
      expect(pending).not.toBeNull();
      expect(pending!.type).toBe("ADD_TO_CART");
      expect(pending!.status).toBe("PENDING");
      expect(pending!.payload.items).toHaveLength(3);
      expect(pending!.payload.totalValue).toBe(75000 + 62000 + 185000);
      // Carrinho NÃO foi alterado ainda antes da confirmação do usuário
      expect(cartRepository.carts).toHaveLength(0);
    }
  });

  it("should reject out-of-stock products and not create a PendingAction when all proposed items are unavailable", async () => {
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-1"),
    });
    await chatSessionRepository.create(session);

    const outOfStockGpu = makeProduct({
      name: "RTX 4090 Founders",
      category: "GPU",
      price: 1100000,
      stock: 0,
    });
    await productsRepository.create(outOfStockGpu);

    llmProvider.enqueueResponse({
      content: null,
      toolCalls: [
        {
          id: "call-oos",
          name: "propose_add_to_cart",
          arguments: JSON.stringify({
            items: [{ productId: outOfStockGpu.id.toString(), quantity: 1 }],
            reason: "Adicionar RTX 4090",
          }),
        },
      ],
    });

    llmProvider.enqueueResponse({
      content: "A RTX 4090 Founders está sem estoque no momento.",
      toolCalls: [],
    });

    const result = await sut.execute({
      sessionId: session.id.toString(),
      userId: "user-1",
      content: "Adiciona a RTX 4090 no meu carrinho",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.pendingAction).toBeNull();
      expect(pendingActionRepository.items).toHaveLength(0);
    }
  });

  it("should return ForbiddenError if session belongs to another user", async () => {
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-owner"),
    });
    await chatSessionRepository.create(session);

    const result = await sut.execute({
      sessionId: session.id.toString(),
      userId: "other-user",
      content: "Olá",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(ForbiddenError);
    }
  });

  it("should return AiNotConfiguredError when no active AI config exists", async () => {
    aiConfigRepository.items = [];
    const session = ChatSession.create({
      userId: new UniqueEntityId("user-1"),
    });
    await chatSessionRepository.create(session);

    const result = await sut.execute({
      sessionId: session.id.toString(),
      userId: "user-1",
      content: "Olá",
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AiNotConfiguredError);
    }
  });
});
