import type { AiConfig } from "../../enterprise/entities/ai-config.ts";

export interface AiConfigRepository {
  findActive(): Promise<AiConfig | null>;
  findCurrent(): Promise<AiConfig | null>;
  save(config: AiConfig): Promise<void>;
}
