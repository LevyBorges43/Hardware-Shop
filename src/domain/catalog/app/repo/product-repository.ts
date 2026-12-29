import type { PaginationParams } from "#src/core/repo/pagination-params.ts";
import { Product } from "../../enterprise/entities/product.ts";

export interface ProductRepository {
    create(product: Product): Promise<Product>
    findById(id: string): Promise<Product | null>
    save(product: Product): Promise<void>
    // Correção 4: operações atômicas de estoque para evitar condição de corrida entre checkouts concorrentes
    decrementStock(productId: string, quantity: number): Promise<boolean>
    incrementStock(productId: string, quantity: number): Promise<void>
    delete(product: string): Promise<void>
    findManyProducts(params: PaginationParams): Promise<Product[]>
    searchProduct(query: string): Promise<Product[] | null>
    findManyProductsBySellerId(sellerId: string, params: PaginationParams): Promise<Product[] | null>
}