import { ProductAttachment } from "../../enterprise/entities/product-attachment.ts";

export interface ProductAttachmentRepository {
    findManyByProductId(productId: string): Promise<ProductAttachment[]>
}