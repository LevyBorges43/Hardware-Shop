import type { ShoppingCartGateway } from "../gateways/shopping-cart-gateway.ts";
import type {
  AssistantTool,
  AssistantToolExecutionContext,
} from "./assistant-tool.ts";

export class GetCartTool implements AssistantTool {
  readonly name = "get_cart";
  private shoppingCartGateway: ShoppingCartGateway;

  constructor(shoppingCartGateway: ShoppingCartGateway) {
    this.shoppingCartGateway = shoppingCartGateway;
  }

  async execute(
    _args: Record<string, unknown>,
    context: AssistantToolExecutionContext,
  ): Promise<Record<string, unknown>> {
    const cart = await this.shoppingCartGateway.getCart(context.userId);

    if (!cart) {
      return {
        items: [],
        totalQuantity: 0,
        totalValue: 0,
      };
    }

    return {
      id: cart.id,
      items: cart.items,
      totalQuantity: cart.totalQuantity,
      totalValue: cart.totalValue,
    };
  }
}
