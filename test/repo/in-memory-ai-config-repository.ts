import type { AiConfigRepository } from "#src/domain/ai-assistant/app/repo/ai-config-repository.ts";
import type { AiConfig } from "#src/domain/ai-assistant/enterprise/entities/ai-config.ts";

export class InMemoryAiConfigRepository implements AiConfigRepository {
  public items: AiConfig[] = [];

  async findActive(): Promise<AiConfig | null> {
    const active = [...this.items]
      .filter((item) => item.isActive)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

    return active[0] ?? null;
  }

  async findCurrent(): Promise<AiConfig | null> {
    const sorted = [...this.items].sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime(),
    );

    return sorted[0] ?? null;
  }

  async save(config: AiConfig): Promise<void> {
    const index = this.items.findIndex(
      (item) => item.id.toString() === config.id.toString(),
    );

    if (index >= 0) {
      this.items[index] = config;
    } else {
      this.items.push(config);
    }
  }
}
