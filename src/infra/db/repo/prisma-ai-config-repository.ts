import type { AiConfigRepository } from "#src/domain/ai-assistant/app/repo/ai-config-repository.ts";
import type { AiConfig } from "#src/domain/ai-assistant/enterprise/entities/ai-config.ts";
import { db } from "../libs/prisma.ts";
import { PrismaAiConfigMapper } from "../mappers/prisma-ai-config-mapper.ts";

export class PrismaAiConfigRepository implements AiConfigRepository {
  async findActive(): Promise<AiConfig | null> {
    const record = await db.aiConfig.findFirst({
      where: {
        isActive: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    if (!record) {
      return null;
    }

    return PrismaAiConfigMapper.toDomain(record);
  }

  async findCurrent(): Promise<AiConfig | null> {
    const record = await db.aiConfig.findFirst({
      orderBy: {
        updatedAt: "desc",
      },
    });

    if (!record) {
      return null;
    }

    return PrismaAiConfigMapper.toDomain(record);
  }

  async save(config: AiConfig): Promise<void> {
    const data = PrismaAiConfigMapper.toPrisma(config);

    await db.aiConfig.upsert({
      where: { id: data.id },
      create: data,
      update: {
        provider: data.provider,
        baseUrl: data.baseUrl,
        model: data.model,
        encryptedApiKey: data.encryptedApiKey,
        systemPrompt: data.systemPrompt,
        isActive: data.isActive,
        updatedById: data.updatedById,
        updatedAt: data.updatedAt,
      },
    });
  }
}
