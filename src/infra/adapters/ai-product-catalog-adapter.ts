import type {
  AssistantCatalogProduct,
  AssistantProductSearchFilters,
  ProductCatalogGateway,
} from "#src/domain/ai-assistant/app/gateways/product-catalog-gateway.ts";
import type { ProductRepository } from "#src/domain/catalog/app/repo/product-repository.ts";
import type { Product } from "#src/domain/catalog/enterprise/entities/product.ts";

function toCatalogProduct(product: Product): AssistantCatalogProduct {
  return {
    id: product.id.toString(),
    name: product.name,
    price: product.price,
    stock: product.stock,
    description: product.description,
    category: product.category,
    specs: product.specs,
  };
}

export class AiProductCatalogAdapter implements ProductCatalogGateway {
  private productRepository: ProductRepository;

  constructor(productRepository: ProductRepository) {
    this.productRepository = productRepository;
  }

  async searchProductsWithFilters(
    filters: AssistantProductSearchFilters,
  ): Promise<AssistantCatalogProduct[]> {
    const products =
      await this.productRepository.searchProductsWithFilters(filters);
    return products.map(toCatalogProduct);
  }

  async findById(productId: string): Promise<AssistantCatalogProduct | null> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      return null;
    }
    return toCatalogProduct(product);
  }
}
