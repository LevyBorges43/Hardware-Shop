import type { PendingActionItem } from "../../enterprise/entities/pending-action.ts";
import type { ShoppingCartGateway } from "../gateways/shopping-cart-gateway.ts";
import type {
  AssistantTool,
  AssistantToolExecutionContext,
} from "./assistant-tool.ts";

export class ProposeRemoveFromCartTool implements AssistantTool {
  readonly name = "propose_remove_from_cart";
  private shoppingCartGateway: ShoppingCartGateway;

  constructor(shoppingCartGateway: ShoppingCartGateway) {
    this.shoppingCartGateway = shoppingCartGateway;
  }

  async execute(
    args: Record<string, unknown>,
    context: AssistantToolExecutionContext,
  ): Promise<Record<string, unknown>> {
    const rawItems = Array.isArray(args.items) ? args.items : [];
    const reason =
      typeof args.reason === "string" && args.reason.trim().length > 0
        ? args.reason.trim()
        : "Remover itens do carrinho";

    const currentCart = await this.shoppingCartGateway.getCart(context.userId);
    const acceptedItems: PendingActionItem[] = [];
    const rejectedItems: Array<{ productId: string; reason: string }> = [];

    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== "object") continue;

      const itemObj = rawItem as Record<string, unknown>;
      const productId =
        typeof itemObj.productId === "string" ? itemObj.productId.trim() : "";

      if (!productId) {
        rejectedItems.push({
          productId: "unknown",
          reason: "Invalid productId.",
        });
        continue;
      }

      const cartItem = currentCart?.items.find(
        (item) => item.productId === productId,
      );

      if (!cartItem) {
        rejectedItems.push({
          productId,
          reason: "Product is not currently in the user's cart.",
        });
        continue;
      }

      const itemToRemove = context.proposalAccumulator.addProposedRemoval({
        productId: cartItem.productId,
        productName: cartItem.name,
        quantity: cartItem.quantity,
        unitPrice: cartItem.price,
      });

      acceptedItems.push(itemToRemove);
    }

    if (acceptedItems.length > 0) {
      context.proposalAccumulator.commitRemoveProposal(reason);
    }

    const summary = context.proposalAccumulator.getRemoveSummary();

    return {
      status:
        acceptedItems.length > 0
          ? "proposed_for_user_confirmation"
          : "rejected",
      proposedItems: summary.items,
      totalValue: summary.totalValue,
      rejectedItems,
    };
  }
}
