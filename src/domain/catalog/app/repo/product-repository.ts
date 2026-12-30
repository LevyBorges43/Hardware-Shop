import type { PaginationParams } from "#src/core/repo/pagination-params.ts";
import { Product } from "../../enterprise/entities/product.ts";

export interface ProductSearchFilters {
    query?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    sortBy?: "price_asc" | "price_desc" | "newest";
    limit?: number;
}

export interface ProductRepository {
    create(product: Product): Promise<Product>
    findById(id: string): Promise<Product | null>
    save(product: Product): Promise<void>
    decrementStock(productId: string, quantity: number): Promise<boolean>
    incrementStock(productId: string, quantity: number): Promise<void>
    delete(product: string): Promise<void>
    findManyProducts(params: PaginationParams): Promise<Product[]>
    searchProduct(query: string): Promise<Product[] | null>
    searchProductsWithFilters(filters: ProductSearchFilters): Promise<Product[]>
    findManyProductsBySellerId(sellerId: string, params: PaginationParams): Promise<Product[] | null>
}
