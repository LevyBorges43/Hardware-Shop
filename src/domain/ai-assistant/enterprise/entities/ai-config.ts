import { Entity } from "#src/core/entity.ts";
import type { Optional } from "#src/core/types/optional.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export interface AiConfigProps {
  provider: string;
  baseUrl: string;
  model: string;
  encryptedApiKey: string;
  systemPrompt: string | null;
  isActive: boolean;
  updatedById: UniqueEntityId;
  createdAt: Date;
  updatedAt: Date;
}

export class AiConfig extends Entity<AiConfigProps> {
  get provider() {
    return this.props.provider;
  }

  get baseUrl() {
    return this.props.baseUrl;
  }

  get model() {
    return this.props.model;
  }

  get encryptedApiKey() {
    return this.props.encryptedApiKey;
  }

  get systemPrompt() {
    return this.props.systemPrompt;
  }

  get isActive() {
    return this.props.isActive;
  }

  get updatedById() {
    return this.props.updatedById;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  update(props: {
    provider?: string;
    baseUrl?: string;
    model?: string;
    encryptedApiKey?: string;
    systemPrompt?: string | null;
    isActive?: boolean;
    updatedById: UniqueEntityId;
  }) {
    if (props.provider !== undefined) {
      this.props.provider = props.provider;
    }
    if (props.baseUrl !== undefined) {
      this.props.baseUrl = props.baseUrl;
    }
    if (props.model !== undefined) {
      this.props.model = props.model;
    }
    if (props.encryptedApiKey !== undefined) {
      this.props.encryptedApiKey = props.encryptedApiKey;
    }
    if (props.systemPrompt !== undefined) {
      this.props.systemPrompt = props.systemPrompt;
    }
    if (props.isActive !== undefined) {
      this.props.isActive = props.isActive;
    }
    this.props.updatedById = props.updatedById;
    this.props.updatedAt = new Date();
  }

  static create(
    props: Optional<
      AiConfigProps,
      | "provider"
      | "baseUrl"
      | "model"
      | "systemPrompt"
      | "isActive"
      | "createdAt"
      | "updatedAt"
    >,
    id?: UniqueEntityId,
  ) {
    const now = new Date();
    return new AiConfig(
      {
        provider: props.provider ?? "deepseek",
        baseUrl: props.baseUrl ?? "https://api.deepseek.com",
        model: props.model ?? "deepseek-chat",
        encryptedApiKey: props.encryptedApiKey,
        systemPrompt: props.systemPrompt ?? null,
        isActive: props.isActive ?? true,
        updatedById: props.updatedById,
        createdAt: props.createdAt ?? now,
        updatedAt: props.updatedAt ?? now,
      },
      id,
    );
  }
}
