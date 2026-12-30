import { describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { PendingActionProposalAccumulator } from "./pending-action-proposal-accumulator.ts";

describe("PendingActionProposalAccumulator", () => {
  it("should return null when no proposal was committed", () => {
    const accumulator = new PendingActionProposalAccumulator();

    const action = accumulator.buildPendingAction({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
    });

    expect(action).toBeNull();
  });

  it("should consolidate repeated add items, sum quantities, and deduplicate reasons", () => {
    const accumulator = new PendingActionProposalAccumulator();

    accumulator.addProposedItem({
      productId: "prod-1",
      productName: "RAM 16GB",
      quantity: 1,
      unitPrice: 25000,
    });
    accumulator.commitAddProposal("Kit memória");

    accumulator.addProposedItem({
      productId: "prod-1",
      productName: "RAM 16GB",
      quantity: 1,
      unitPrice: 25000,
    });
    accumulator.addProposedItem({
      productId: "prod-2",
      productName: "SSD 1TB",
      quantity: 1,
      unitPrice: 40000,
    });
    accumulator.commitAddProposal("Kit memória");
    accumulator.commitAddProposal("Armazenamento NVMe");

    expect(accumulator.getProposedAddQuantity("prod-1")).toBe(2);

    const action = accumulator.buildPendingAction({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
    });

    expect(action).not.toBeNull();
    expect(action!.type).toBe("ADD_TO_CART");
    expect(action!.summary).toBe("Kit memória; Armazenamento NVMe");
    expect(action!.payload.items).toHaveLength(2);
    expect(action!.payload.totalValue).toBe(2 * 25000 + 40000);
  });

  it("should build a REMOVE_FROM_CART PendingAction when removal was the last committed action", () => {
    const accumulator = new PendingActionProposalAccumulator();

    accumulator.addProposedRemoval({
      productId: "prod-1",
      productName: "Fonte 500W",
      quantity: 1,
      unitPrice: 30000,
    });
    accumulator.commitRemoveProposal("Trocar fonte por modelo mais potente");

    const action = accumulator.buildPendingAction({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
    });

    expect(action).not.toBeNull();
    expect(action!.type).toBe("REMOVE_FROM_CART");
    expect(action!.summary).toBe("Trocar fonte por modelo mais potente");
    expect(action!.payload.totalValue).toBe(30000);
  });
});
