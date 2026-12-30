import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { AiConfig } from "#src/domain/ai-assistant/enterprise/entities/ai-config.ts";

export interface PrismaAiConfigRecord {
  id: string;
  provider: string;
  baseUrl: string;
  model: string;
  encryptedApiKey: string;
  systemPrompt: string | null;
  isActive: boolean;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

export class PrismaAiConfigMapper {
  static toPrisma(config: AiConfig) {
    return {
      id: config.id.toString(),
      provider: config.provider,
      baseUrl: config.baseUrl,
      model: config.model,
      encryptedApiKey: config.encryptedApiKey,
      systemPrompt: config.systemPrompt,
      isActive: config.isActive,
      updatedById: config.updatedById.toString(),
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    };
  }

  static toDomain(raw: PrismaAiConfigRecord): AiConfig {
    return AiConfig.create(
      {
        provider: raw.provider,
        baseUrl: raw.baseUrl,
        model: raw.model,
        encryptedApiKey: raw.encryptedApiKey,
        systemPrompt: raw.systemPrompt,
        isActive: raw.isActive,
        updatedById: new UniqueEntityId(raw.updatedById),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }
}
