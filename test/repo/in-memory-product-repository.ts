import type { PaginationParams } from "#src/core/repo/pagination-params.ts";
import type {
    ProductRepository,
    ProductSearchFilters,
} from "#src/domain/catalog/app/repo/product-repository.ts";
import { Product } from "#src/domain/catalog/enterprise/entities/product.ts";

export class InMemoryProductsRepository implements ProductRepository {
    public products: Product[] = []

    async create(product: Product): Promise<Product> {
        this.products.push(product)
        return product
    }

    async findById(id: string): Promise<Product | null> {
        const product = this.products.find(product => product.id.toString() === id)

        if (!product) {
            return null
        }
        return product
    }

    async save(product: Product): Promise<void> {
        const itemIndex = this.products.findIndex(item => item.id.toString() === product.id.toString())
        this.products[itemIndex] = product
    }

    // Correção 4: implementação em memória das operações atômicas de estoque
    async decrementStock(productId: string, quantity: number): Promise<boolean> {
        const product = this.products.find(item => item.id.toString() === productId)
        if (!product || product.stock < quantity) {
            return false
        }

        product.stock -= quantity
        return true
    }

    async incrementStock(productId: string, quantity: number): Promise<void> {
        const product = this.products.find(item => item.id.toString() === productId)
        if (product) {
            product.stock += quantity
        }
    }

    async delete(product: string): Promise<void> {
        const productIndex = this.products.findIndex(item => item.id.toString() === product)
        this.products.splice(productIndex, 1)
    }

    async findManyProducts({ page }: PaginationParams): Promise<Product[]> {
        const product = this.products.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .slice((page - 1) * 20, page * 20)

        return product
    }

    async searchProduct(query: string): Promise<Product[]> {
        const product = this.products.filter(product => product.name.toLowerCase().includes(query.toLowerCase()))
        return product
    }

    async searchProductsWithFilters(filters: ProductSearchFilters): Promise<Product[]> {
        let filtered = [...this.products]

        if (filters.query && filters.query.trim().length > 0) {
            const term = filters.query.trim().toLowerCase()
            filtered = filtered.filter((product) =>
                product.name.toLowerCase().includes(term) ||
                product.description.toLowerCase().includes(term) ||
                product.category.toLowerCase().includes(term)
            )
        }

        if (filters.category && filters.category.trim().length > 0) {
            const category = filters.category.trim().toLowerCase()
            filtered = filtered.filter((product) =>
                product.category.toLowerCase().includes(category)
            )
        }

        if (filters.minPrice !== undefined) {
            filtered = filtered.filter((product) => product.price >= filters.minPrice!)
        }

        if (filters.maxPrice !== undefined) {
            filtered = filtered.filter((product) => product.price <= filters.maxPrice!)
        }

        if (filters.inStockOnly) {
            filtered = filtered.filter((product) => product.stock > 0)
        }

        if (filters.sortBy === "price_asc") {
            filtered.sort((a, b) => a.price - b.price)
        } else if (filters.sortBy === "price_desc") {
            filtered.sort((a, b) => b.price - a.price)
        } else {
            filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        }

        const limit = Math.min(Math.max(filters.limit ?? 20, 1), 50)
        return filtered.slice(0, limit)
    }

    async findManyProductsBySellerId(sellerId: string, { page }: PaginationParams): Promise<Product[] | null> {
        const product = this.products.filter(product => product.authorId.toString() === sellerId)
            .slice((page - 1) * 20, page * 20)

        return product
    }
}