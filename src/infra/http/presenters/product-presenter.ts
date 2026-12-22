import { Product } from "#src/domain/marketplace/enterprise/entities/product.ts";

export class ProductPresenter {
  static toHTTP(product: Product) {
    return {
      id: product.id.toString(),
      name: product.name,
      price: product.price,
      stock: product.stock,
      description: product.description,
      category: product.category,
      specs: product.specs,
      attachmentsIds: product.attachments
        .getItems()
        .map((attachment) => attachment.attachmentId.toString()),
      createdAt: product.createdAt.toISOString(),
    };
  }
}
