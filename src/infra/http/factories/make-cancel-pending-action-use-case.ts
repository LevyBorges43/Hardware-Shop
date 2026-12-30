import { CancelPendingActionUseCase } from "#src/domain/ai-assistant/app/use-cases/cancel-pending-action.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaChatMessageRepository } from "#src/infra/db/repo/prisma-chat-message-repository.ts";
import { PrismaPendingActionRepository } from "#src/infra/db/repo/prisma-pending-action-repository.ts";
import { env } from "../env/index.ts";

export function makeCancelPendingActionUseCase() {
  const secretCipher = new AesGcmSecretCipher(env.AI_ENCRYPTION_KEY);
  const pendingActionRepository = new PrismaPendingActionRepository(
    secretCipher,
  );
  const chatMessageRepository = new PrismaChatMessageRepository(secretCipher);

  return new CancelPendingActionUseCase(
    pendingActionRepository,
    chatMessageRepository,
  );
}
