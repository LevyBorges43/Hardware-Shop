export interface CatalogProduct {
    id: string;
    sellerId: string;
    name: string;
    price: number;
    stock: number;
}

export interface ProductGateway {
    findById(productId: string): Promise<CatalogProduct | null>;
    decrementStock(productId: string, quantity: number): Promise<boolean>;
    incrementStock(productId: string, quantity: number): Promise<void>;
}
