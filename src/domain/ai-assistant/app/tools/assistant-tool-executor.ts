import type { LlmMessage, LlmToolCall } from "../gateways/llm-provider.ts";
import type { ProductCatalogGateway } from "../gateways/product-catalog-gateway.ts";
import type { ShoppingCartGateway } from "../gateways/shopping-cart-gateway.ts";
import type {
  AssistantTool,
  AssistantToolExecutionContext,
} from "./assistant-tool.ts";
import { GetCartTool } from "./get-cart-tool.ts";
import { GetProductDetailsTool } from "./get-product-details-tool.ts";
import { ProposeAddToCartTool } from "./propose-add-to-cart-tool.ts";
import { ProposeRemoveFromCartTool } from "./propose-remove-from-cart-tool.ts";
import { SearchProductsTool } from "./search-products-tool.ts";

function parseToolArguments(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function createDefaultAssistantTools(
  productCatalogGateway: ProductCatalogGateway,
  shoppingCartGateway: ShoppingCartGateway,
): AssistantTool[] {
  return [
    new SearchProductsTool(productCatalogGateway),
    new GetProductDetailsTool(productCatalogGateway),
    new GetCartTool(shoppingCartGateway),
    new ProposeAddToCartTool(productCatalogGateway, shoppingCartGateway),
    new ProposeRemoveFromCartTool(shoppingCartGateway),
  ];
}

export class AssistantToolExecutor {
  private tools = new Map<string, AssistantTool>();

  constructor(tools: AssistantTool[]) {
    for (const tool of tools) {
      this.tools.set(tool.name, tool);
    }
  }

  async execute(
    toolCall: LlmToolCall,
    context: AssistantToolExecutionContext,
  ): Promise<LlmMessage> {
    const args = parseToolArguments(toolCall.arguments);

    if (!args) {
      return this.buildToolMessage(toolCall, {
        error: "Invalid JSON arguments for tool call.",
      });
    }

    const tool = this.tools.get(toolCall.name);

    if (!tool) {
      return this.buildToolMessage(toolCall, {
        error: `Unknown tool: ${toolCall.name}`,
      });
    }

    const payload = await tool.execute(args, context);
    return this.buildToolMessage(toolCall, payload);
  }

  private buildToolMessage(
    toolCall: LlmToolCall,
    payload: Record<string, unknown>,
  ): LlmMessage {
    return {
      role: "tool",
      toolCallId: toolCall.id,
      name: toolCall.name,
      content: JSON.stringify(payload),
    };
  }
}
