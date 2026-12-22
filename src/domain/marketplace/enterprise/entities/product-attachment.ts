import { Entity } from "#src/core/entity.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export interface ProductAttachmentProps {
    productId: UniqueEntityId;
    attachmentId: UniqueEntityId;
}

export class ProductAttachment extends Entity<ProductAttachmentProps> {
    get productId() {
        return this.props.productId
    }

    get attachmentId() {
        return this.props.attachmentId
    }


    static create(props: ProductAttachmentProps, id?: UniqueEntityId) {
        const productAttachment = new ProductAttachment({
            ...props,
        }, id)

        return productAttachment
    }
}