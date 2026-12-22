import { Entity } from "#src/core/entity.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { Optional } from "#src/core/types/optional.ts";

export interface AttachmentProps {
    link: string;
    createdAt?: Date;
}

export class Attachment extends Entity<AttachmentProps> {
    get link() {
        return this.props.link
    }

    get createdAt() {
        return this.props.createdAt
    }

    static create(props: Optional<AttachmentProps, 'createdAt'>, id?: UniqueEntityId) {
        const attachment = new Attachment({
            ...props,
            createdAt: props.createdAt ?? new Date(),
        }, id)

        return attachment
    }
}