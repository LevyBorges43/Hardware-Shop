import type { ProductCatalogGateway } from "../gateways/product-catalog-gateway.ts";
import type { AssistantTool } from "./assistant-tool.ts";

export class GetProductDetailsTool implements AssistantTool {
  readonly name = "get_product_details";
  private productCatalogGateway: ProductCatalogGateway;

  constructor(productCatalogGateway: ProductCatalogGateway) {
    this.productCatalogGateway = productCatalogGateway;
  }

  async execute(
    args: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const productId = typeof args.productId === "string" ? args.productId : "";
    const product = productId
      ? await this.productCatalogGateway.findById(productId)
      : null;

    if (!product) {
      return { error: "Product not found." };
    }

    return {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      description: product.description,
      specs: product.specs,
    };
  }
}
