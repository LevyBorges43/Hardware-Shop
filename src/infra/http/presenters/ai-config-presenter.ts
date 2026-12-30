import type { AiConfig } from "#src/domain/ai-assistant/enterprise/entities/ai-config.ts";

export class AiConfigPresenter {
  static toHTTP(config: AiConfig, maskedApiKey: string) {
    return {
      id: config.id.toString(),
      provider: config.provider,
      baseUrl: config.baseUrl,
      model: config.model,
      apiKeyMasked: maskedApiKey,
      systemPrompt: config.systemPrompt,
      isActive: config.isActive,
      updatedById: config.updatedById.toString(),
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,
    };
  }
}
