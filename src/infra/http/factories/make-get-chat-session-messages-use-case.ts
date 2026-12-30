import { GetChatSessionMessagesUseCase } from "#src/domain/ai-assistant/app/use-cases/get-chat-session-messages.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaChatMessageRepository } from "#src/infra/db/repo/prisma-chat-message-repository.ts";
import { PrismaChatSessionRepository } from "#src/infra/db/repo/prisma-chat-session-repository.ts";
import { PrismaPendingActionRepository } from "#src/infra/db/repo/prisma-pending-action-repository.ts";
import { env } from "../env/index.ts";

export function makeGetChatSessionMessagesUseCase() {
  const secretCipher = new AesGcmSecretCipher(env.AI_ENCRYPTION_KEY);
  const chatSessionRepository = new PrismaChatSessionRepository(secretCipher);
  const chatMessageRepository = new PrismaChatMessageRepository(secretCipher);
  const pendingActionRepository = new PrismaPendingActionRepository(
    secretCipher,
  );

  return new GetChatSessionMessagesUseCase(
    chatSessionRepository,
    chatMessageRepository,
    pendingActionRepository,
  );
}
