import type { ProductAttachmentRepository } from "#src/domain/marketplace/app/repo/product-attachment-repository.ts";
import { ProductAttachment } from "#src/domain/marketplace/enterprise/entities/product-attachment.ts";
import { db } from "../libs/prisma.ts";
import { PrismaProductAttachmentMapper } from "../mappers/prisma-product-attachment-mapper.ts";

export class PrismaProductAttachmentRepository implements ProductAttachmentRepository {
  async findManyByProductId(productId: string): Promise<ProductAttachment[]> {
    const productAttachments = await db.productAttachment.findMany({
      where: { productId },
    });

    return productAttachments.map(PrismaProductAttachmentMapper.toDomain);
  }
}
