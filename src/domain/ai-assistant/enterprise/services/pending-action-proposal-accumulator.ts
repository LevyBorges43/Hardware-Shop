import type { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import {
  PendingAction,
  type PendingActionItem,
  type PendingActionType,
} from "../entities/pending-action.ts";

export interface ProposalSummary {
  items: PendingActionItem[];
  totalValue: number;
}

export class PendingActionProposalAccumulator {
  private proposedAddItems = new Map<string, PendingActionItem>();
  private proposedAddReasons: string[] = [];
  private proposedRemoveItems = new Map<string, PendingActionItem>();
  private proposedRemoveReasons: string[] = [];
  private lastProposedActionType: PendingActionType | null = null;

  getProposedAddQuantity(productId: string): number {
    return this.proposedAddItems.get(productId)?.quantity ?? 0;
  }

  addProposedItem(item: PendingActionItem): PendingActionItem {
    const existingQty = this.getProposedAddQuantity(item.productId);
    const updatedItem: PendingActionItem = {
      productId: item.productId,
      productName: item.productName,
      quantity: existingQty + item.quantity,
      unitPrice: item.unitPrice,
    };

    this.proposedAddItems.set(item.productId, updatedItem);
    return updatedItem;
  }

  commitAddProposal(reason: string): void {
    this.proposedAddReasons.push(reason);
    this.lastProposedActionType = "ADD_TO_CART";
  }

  getAddSummary(): ProposalSummary {
    return this.summarize(this.proposedAddItems);
  }

  addProposedRemoval(item: PendingActionItem): PendingActionItem {
    this.proposedRemoveItems.set(item.productId, item);
    return item;
  }

  commitRemoveProposal(reason: string): void {
    this.proposedRemoveReasons.push(reason);
    this.lastProposedActionType = "REMOVE_FROM_CART";
  }

  getRemoveSummary(): ProposalSummary {
    return this.summarize(this.proposedRemoveItems);
  }

  buildPendingAction(params: {
    sessionId: UniqueEntityId;
    userId: UniqueEntityId;
  }): PendingAction | null {
    if (
      this.lastProposedActionType === "ADD_TO_CART" &&
      this.proposedAddItems.size > 0
    ) {
      return this.createAction(
        params,
        "ADD_TO_CART",
        this.proposedAddItems,
        this.proposedAddReasons,
      );
    }

    if (
      this.lastProposedActionType === "REMOVE_FROM_CART" &&
      this.proposedRemoveItems.size > 0
    ) {
      return this.createAction(
        params,
        "REMOVE_FROM_CART",
        this.proposedRemoveItems,
        this.proposedRemoveReasons,
      );
    }

    return null;
  }

  private createAction(
    params: { sessionId: UniqueEntityId; userId: UniqueEntityId },
    type: PendingActionType,
    itemsMap: Map<string, PendingActionItem>,
    reasons: string[],
  ): PendingAction {
    const { items, totalValue } = this.summarize(itemsMap);
    const summary = Array.from(new Set(reasons)).join("; ");

    return PendingAction.create({
      sessionId: params.sessionId,
      userId: params.userId,
      type,
      summary,
      payload: {
        items,
        totalValue,
      },
    });
  }

  private summarize(
    itemsMap: Map<string, PendingActionItem>,
  ): ProposalSummary {
    const items = Array.from(itemsMap.values());
    const totalValue = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    return { items, totalValue };
  }
}
