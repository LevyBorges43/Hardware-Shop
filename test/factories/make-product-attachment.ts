import { ProductAttachment, type ProductAttachmentProps } from "#src/domain/marketplace/enterprise/entities/product-attachment.ts"
import { UniqueEntityId } from "#src/core/unique-entity-id.ts"

export function makeProductAttachment(
    override: Partial<ProductAttachmentProps> = {},
    id?: UniqueEntityId
) {


    const productAttachment = ProductAttachment.create(
        {
            productId: new UniqueEntityId(),
            attachmentId: new UniqueEntityId(),
            ...override,
        },
        id
    )

    return productAttachment
}