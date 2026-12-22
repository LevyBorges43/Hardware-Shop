import type { ProductAttachmentRepository } from "#src/domain/marketplace/app/repo/product-attachment-repository.ts";
import { ProductAttachment } from "#src/domain/marketplace/enterprise/entities/product-attachment.ts";

export class InMemoryProductAttachmentRepository implements ProductAttachmentRepository {
    public products: ProductAttachment[] = []

    async findManyByProductId(productId: string): Promise<ProductAttachment[]> {
        const product = this.products.filter(product => product.productId.toString() === productId)
        return product
    }
}
