import { WatchedList } from "#src/core/entities/watched-list.ts";
import { ProductAttachment } from "./product-attachment.ts";

export class ProductAttachmentList extends WatchedList<ProductAttachment> {
    compareItems(a: ProductAttachment, b: ProductAttachment): boolean {
        return a.attachmentId.equals(b.attachmentId)
    }
}
