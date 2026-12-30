import type { Prisma } from "#generated/prisma";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";
import {
  PendingAction,
  type PendingActionPayload,
  type PendingActionStatus,
  type PendingActionType,
} from "#src/domain/ai-assistant/enterprise/entities/pending-action.ts";

export interface PrismaPendingActionRecord {
  id: string;
  sessionId: string;
  userId: string;
  type: PendingActionType;
  status: PendingActionStatus;
  summary: string;
  payload: Prisma.JsonValue;
  expiresAt: Date;
  createdAt: Date;
  resolvedAt: Date | null;
}

export class PrismaPendingActionMapper {
  static toPrisma(action: PendingAction, cipher: SecretCipher) {
    return {
      id: action.id.toString(),
      sessionId: action.sessionId.toString(),
      userId: action.userId.toString(),
      type: action.type,
      status: action.status,
      summary: cipher.encrypt(action.summary),
      payload: action.payload as unknown as Prisma.InputJsonValue,
      expiresAt: action.expiresAt,
      createdAt: action.createdAt,
      resolvedAt: action.resolvedAt,
    };
  }

  static toDomain(
    raw: PrismaPendingActionRecord,
    cipher: SecretCipher,
  ): PendingAction {
    return PendingAction.create(
      {
        sessionId: new UniqueEntityId(raw.sessionId),
        userId: new UniqueEntityId(raw.userId),
        type: raw.type,
        status: raw.status,
        summary: cipher.decrypt(raw.summary),
        payload: raw.payload as unknown as PendingActionPayload,
        expiresAt: raw.expiresAt,
        createdAt: raw.createdAt,
        resolvedAt: raw.resolvedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }
}
