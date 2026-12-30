import type {
  AssistantProductSearchFilters,
  ProductCatalogGateway,
} from "../gateways/product-catalog-gateway.ts";
import type { AssistantTool } from "./assistant-tool.ts";

export class SearchProductsTool implements AssistantTool {
  readonly name = "search_products";
  private productCatalogGateway: ProductCatalogGateway;

  constructor(productCatalogGateway: ProductCatalogGateway) {
    this.productCatalogGateway = productCatalogGateway;
  }

  async execute(
    args: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const filters: AssistantProductSearchFilters = {
      query: typeof args.query === "string" ? args.query : undefined,
      category: typeof args.category === "string" ? args.category : undefined,
      minPrice: typeof args.minPrice === "number" ? args.minPrice : undefined,
      maxPrice: typeof args.maxPrice === "number" ? args.maxPrice : undefined,
      inStockOnly:
        typeof args.inStockOnly === "boolean" ? args.inStockOnly : undefined,
      sortBy:
        args.sortBy === "price_asc" ||
        args.sortBy === "price_desc" ||
        args.sortBy === "newest"
          ? args.sortBy
          : undefined,
      limit: typeof args.limit === "number" ? args.limit : undefined,
    };

    const products =
      await this.productCatalogGateway.searchProductsWithFilters(filters);

    return {
      count: products.length,
      products: products.map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        stock: product.stock,
        description: product.description,
        specs: product.specs,
      })),
    };
  }
}
