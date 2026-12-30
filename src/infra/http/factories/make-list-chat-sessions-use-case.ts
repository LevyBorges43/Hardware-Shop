import { ListChatSessionsUseCase } from "#src/domain/ai-assistant/app/use-cases/list-chat-sessions.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaChatSessionRepository } from "#src/infra/db/repo/prisma-chat-session-repository.ts";
import { env } from "../env/index.ts";

export function makeListChatSessionsUseCase() {
  const secretCipher = new AesGcmSecretCipher(env.AI_ENCRYPTION_KEY);
  const chatSessionRepository = new PrismaChatSessionRepository(secretCipher);

  return new ListChatSessionsUseCase(chatSessionRepository);
}
