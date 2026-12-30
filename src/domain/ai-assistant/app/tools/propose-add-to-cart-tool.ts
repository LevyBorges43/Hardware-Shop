import type { PendingActionItem } from "../../enterprise/entities/pending-action.ts";
import type { ProductCatalogGateway } from "../gateways/product-catalog-gateway.ts";
import type { ShoppingCartGateway } from "../gateways/shopping-cart-gateway.ts";
import type {
  AssistantTool,
  AssistantToolExecutionContext,
} from "./assistant-tool.ts";

export class ProposeAddToCartTool implements AssistantTool {
  readonly name = "propose_add_to_cart";
  private productCatalogGateway: ProductCatalogGateway;
  private shoppingCartGateway: ShoppingCartGateway;

  constructor(
    productCatalogGateway: ProductCatalogGateway,
    shoppingCartGateway: ShoppingCartGateway,
  ) {
    this.productCatalogGateway = productCatalogGateway;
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
        : "Adicionar itens ao carrinho";

    const currentCart = await this.shoppingCartGateway.getCart(context.userId);
    const acceptedItems: PendingActionItem[] = [];
    const rejectedItems: Array<{ productId: string; reason: string }> = [];

    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== "object") continue;

      const itemObj = rawItem as Record<string, unknown>;
      const productId =
        typeof itemObj.productId === "string" ? itemObj.productId.trim() : "";
      const quantity =
        typeof itemObj.quantity === "number" &&
        Number.isInteger(itemObj.quantity) &&
        itemObj.quantity > 0
          ? itemObj.quantity
          : 0;

      if (!productId || quantity <= 0) {
        rejectedItems.push({
          productId: productId || "unknown",
          reason: "Invalid productId or quantity.",
        });
        continue;
      }

      const product = await this.productCatalogGateway.findById(productId);
      if (!product) {
        rejectedItems.push({
          productId,
          reason: "Product not found in store catalog.",
        });
        continue;
      }

      const inCartQty =
        currentCart?.items.find((item) => item.productId === productId)
          ?.quantity ?? 0;
      const alreadyProposedQty =
        context.proposalAccumulator.getProposedAddQuantity(productId);
      const totalRequestedQty = inCartQty + alreadyProposedQty + quantity;

      if (product.stock <= 0 || totalRequestedQty > product.stock) {
        rejectedItems.push({
          productId,
          reason: `Insufficient stock for ${product.name}. Available stock: ${product.stock}.`,
        });
        continue;
      }

      const updatedItem = context.proposalAccumulator.addProposedItem({
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice: product.price,
      });

      acceptedItems.push(updatedItem);
    }

    if (acceptedItems.length > 0) {
      context.proposalAccumulator.commitAddProposal(reason);
    }

    const summary = context.proposalAccumulator.getAddSummary();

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
