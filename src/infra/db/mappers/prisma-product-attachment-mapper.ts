import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ProductAttachment } from "#src/domain/marketplace/enterprise/entities/product-attachment.ts";
import type { ProductAttachment as PrismaProductAttachment } from "#generated/prisma";

export class PrismaProductAttachmentMapper {
  static toDomain(raw: PrismaProductAttachment): ProductAttachment {
    return ProductAttachment.create(
      {
        productId: new UniqueEntityId(raw.productId),
        attachmentId: new UniqueEntityId(raw.attachmentId),
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrisma(productAttachment: ProductAttachment) {
    return {
      id: productAttachment.id.toString(),
      productId: productAttachment.productId.toString(),
      attachmentId: productAttachment.attachmentId.toString(),
    };
  }
}
