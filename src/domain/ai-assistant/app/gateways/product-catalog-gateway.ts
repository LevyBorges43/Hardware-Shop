export interface AssistantProductSearchFilters {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: "price_asc" | "price_desc" | "newest";
  limit?: number;
}

export interface AssistantCatalogProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  category: string;
  specs: Record<string, number | string | boolean>;
}

export interface ProductCatalogGateway {
  searchProductsWithFilters(
    filters: AssistantProductSearchFilters,
  ): Promise<AssistantCatalogProduct[]>;
  findById(productId: string): Promise<AssistantCatalogProduct | null>;
}
