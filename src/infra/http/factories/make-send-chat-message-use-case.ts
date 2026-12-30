import { AiConfigResolver } from "#src/domain/ai-assistant/app/services/ai-config-resolver.ts";
import { AssistantConversationRunner } from "#src/domain/ai-assistant/app/services/assistant-conversation-runner.ts";
import {
  AssistantToolExecutor,
  createDefaultAssistantTools,
} from "#src/domain/ai-assistant/app/tools/assistant-tool-executor.ts";
import { SendChatMessageUseCase } from "#src/domain/ai-assistant/app/use-cases/send-chat-message.ts";
import { AiProductCatalogAdapter } from "#src/infra/adapters/ai-product-catalog-adapter.ts";
import { AiShoppingCartAdapter } from "#src/infra/adapters/ai-shopping-cart-adapter.ts";
import { OpenAiCompatibleLlmProvider } from "#src/infra/ai/openai-compatible-llm-provider.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaAiConfigRepository } from "#src/infra/db/repo/prisma-ai-config-repository.ts";
import { PrismaChatMessageRepository } from "#src/infra/db/repo/prisma-chat-message-repository.ts";
import { PrismaChatSessionRepository } from "#src/infra/db/repo/prisma-chat-session-repository.ts";
import { PrismaPendingActionRepository } from "#src/infra/db/repo/prisma-pending-action-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { env } from "../env/index.ts";
import { makeAddProductToCartUseCase } from "./make-add-product-to-cart-use-case.ts";
import { makeDeleteProductFromCartUseCase } from "./make-delete-product-from-cart-use-case.ts";
import { makeGetUserCartProduct } from "./make-get-user-cart-product.ts";

export function makeSendChatMessageUseCase() {
  const secretCipher = new AesGcmSecretCipher(env.AI_ENCRYPTION_KEY);
  const aiConfigRepository = new PrismaAiConfigRepository();
  const chatSessionRepository = new PrismaChatSessionRepository(secretCipher);
  const chatMessageRepository = new PrismaChatMessageRepository(secretCipher);
  const pendingActionRepository = new PrismaPendingActionRepository(
    secretCipher,
  );
  const llmProvider = new OpenAiCompatibleLlmProvider();
  const productCatalogGateway = new AiProductCatalogAdapter(
    new PrismaProductRepository(),
  );
  const shoppingCartGateway = new AiShoppingCartAdapter(
    makeGetUserCartProduct(),
    makeAddProductToCartUseCase(),
    makeDeleteProductFromCartUseCase(),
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

  return new SendChatMessageUseCase(
    chatSessionRepository,
    chatMessageRepository,
    pendingActionRepository,
    aiConfigResolver,
    conversationRunner,
  );
}
