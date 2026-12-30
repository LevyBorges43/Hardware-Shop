import { Entity } from "#src/core/entity.ts";
import type { Optional } from "#src/core/types/optional.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export type PendingActionType = "ADD_TO_CART" | "REMOVE_FROM_CART";
export type PendingActionStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELED"
  | "EXPIRED";

export interface PendingActionItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface PendingActionPayload {
  items: PendingActionItem[];
  totalValue: number;
}

export interface PendingActionProps {
  sessionId: UniqueEntityId;
  userId: UniqueEntityId;
  type: PendingActionType;
  status: PendingActionStatus;
  summary: string;
  payload: PendingActionPayload;
  expiresAt: Date;
  createdAt: Date;
  resolvedAt: Date | null;
}

const DEFAULT_EXPIRATION_MS = 15 * 60 * 1000;

export class PendingAction extends Entity<PendingActionProps> {
  get sessionId() {
    return this.props.sessionId;
  }

  get userId() {
    return this.props.userId;
  }

  get type() {
    return this.props.type;
  }

  get status() {
    return this.props.status;
  }

  get summary() {
    return this.props.summary;
  }

  get payload() {
    return this.props.payload;
  }

  get expiresAt() {
    return this.props.expiresAt;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get resolvedAt() {
    return this.props.resolvedAt;
  }

  isPending(): boolean {
    return this.props.status === "PENDING";
  }

  isExpired(now: Date = new Date()): boolean {
    return this.props.status === "EXPIRED" || now.getTime() >= this.props.expiresAt.getTime();
  }

  confirm(now: Date = new Date()) {
    this.props.status = "CONFIRMED";
    this.props.resolvedAt = now;
  }

  cancel(now: Date = new Date()) {
    this.props.status = "CANCELED";
    this.props.resolvedAt = now;
  }

  markExpired(now: Date = new Date()) {
    this.props.status = "EXPIRED";
    this.props.resolvedAt = now;
  }

  static create(
    props: Optional<
      PendingActionProps,
      "status" | "expiresAt" | "createdAt" | "resolvedAt"
    >,
    id?: UniqueEntityId,
  ) {
    const createdAt = props.createdAt ?? new Date();
    return new PendingAction(
      {
        sessionId: props.sessionId,
        userId: props.userId,
        type: props.type,
        status: props.status ?? "PENDING",
        summary: props.summary,
        payload: props.payload,
        expiresAt:
          props.expiresAt ??
          new Date(createdAt.getTime() + DEFAULT_EXPIRATION_MS),
        createdAt,
        resolvedAt: props.resolvedAt ?? null,
      },
      id,
    );
  }
}
