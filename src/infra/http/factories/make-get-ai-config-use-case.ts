import { GetAiConfigUseCase } from "#src/domain/ai-assistant/app/use-cases/get-ai-config.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaAiConfigRepository } from "#src/infra/db/repo/prisma-ai-config-repository.ts";
import { env } from "../env/index.ts";

export function makeGetAiConfigUseCase() {
  const aiConfigRepository = new PrismaAiConfigRepository();
  const secretCipher = new AesGcmSecretCipher(env.AI_ENCRYPTION_KEY);

  return new GetAiConfigUseCase(aiConfigRepository, secretCipher);
}
