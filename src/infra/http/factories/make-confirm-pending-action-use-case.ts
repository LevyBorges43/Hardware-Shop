import { ConfirmPendingActionUseCase } from "#src/domain/ai-assistant/app/use-cases/confirm-pending-action.ts";
import { AiProductCatalogAdapter } from "#src/infra/adapters/ai-product-catalog-adapter.ts";
import { AiShoppingCartAdapter } from "#src/infra/adapters/ai-shopping-cart-adapter.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaChatMessageRepository } from "#src/infra/db/repo/prisma-chat-message-repository.ts";
import { PrismaPendingActionRepository } from "#src/infra/db/repo/prisma-pending-action-repository.ts";
import { PrismaProductRepository } from "#src/infra/db/repo/prisma-product-repository.ts";
import { env } from "../env/index.ts";
import { makeAddProductToCartUseCase } from "./make-add-product-to-cart-use-case.ts";
import { makeDeleteProductFromCartUseCase } from "./make-delete-product-from-cart-use-case.ts";
import { makeGetUserCartProduct } from "./make-get-user-cart-product.ts";

export function makeConfirmPendingActionUseCase() {
  const secretCipher = new AesGcmSecretCipher(env.AI_ENCRYPTION_KEY);
  const pendingActionRepository = new PrismaPendingActionRepository(
    secretCipher,
  );
  const chatMessageRepository = new PrismaChatMessageRepository(secretCipher);
  const productCatalogGateway = new AiProductCatalogAdapter(
    new PrismaProductRepository(),
  );
  const shoppingCartGateway = new AiShoppingCartAdapter(
    makeGetUserCartProduct(),
    makeAddProductToCartUseCase(),
    makeDeleteProductFromCartUseCase(),
  );

  return new ConfirmPendingActionUseCase(
    pendingActionRepository,
    chatMessageRepository,
    productCatalogGateway,
    shoppingCartGateway,
  );
}
