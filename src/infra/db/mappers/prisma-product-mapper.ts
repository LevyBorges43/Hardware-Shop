import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import {
  Product,
  type ProductSpecs,
} from "#src/domain/marketplace/enterprise/entities/product.ts";
import { ProductAttachmentList } from "#src/domain/marketplace/enterprise/entities/product-attachment-list.ts";
import { ProductAttachment } from "#src/domain/marketplace/enterprise/entities/product-attachment.ts";
import type {
  Product as PrismaProduct,
  ProductAttachment as PrismaProductAttachment,
} from "#generated/prisma";

type PrismaProductWithAttachments = PrismaProduct & {
  attachments: PrismaProductAttachment[];
};

export class PrismaProductMapper {
  static toDomain(raw: PrismaProductWithAttachments): Product {
    const attachments = raw.attachments.map((attachment) =>
      ProductAttachment.create(
        {
          productId: new UniqueEntityId(attachment.productId),
          attachmentId: new UniqueEntityId(attachment.attachmentId),
        },
        new UniqueEntityId(attachment.id),
      ),
    );

    return Product.create(
      {
        authorId: new UniqueEntityId(raw.authorId),
        name: raw.name,
        price: raw.price,
        stock: raw.stock,
        description: raw.description,
        category: raw.category,
        specs: raw.specs as ProductSpecs,
        createdAt: raw.createdAt,
        attachments: new ProductAttachmentList(attachments),
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrisma(product: Product) {
    return {
      id: product.id.toString(),
      authorId: product.authorId.toString(),
      name: product.name,
      price: product.price,
      stock: product.stock,
      description: product.description,
      category: product.category,
      specs: product.specs,
      createdAt: product.createdAt,
    };
  }
}
