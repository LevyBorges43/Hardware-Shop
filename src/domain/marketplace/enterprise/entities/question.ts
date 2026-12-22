import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { Optional } from "#src/core/types/optional.ts";
import { AggregateRoot } from "#src/core/entities/aggregate-root.ts";
import { QuestionCreatedEvent } from "../events/question-created-event.ts";

export interface QuestionProps {
    id?: UniqueEntityId;
    authorId: UniqueEntityId;
    productId: UniqueEntityId;
    content: string;
    createdAt: Date;
    updatedAt?: Date;
}

export class Question extends AggregateRoot<QuestionProps> {
    get authorId() {
        return this.props.authorId
    }

    get productId() {
        return this.props.productId
    }

    get content() {
        return this.props.content
    }

    set content(newContent: string) {
        this.props.content = newContent
        this.touch()
    }

    get createdAt() {
        return this.props.createdAt
    }

    get updatedAt() {
        return this.props.updatedAt
    }

    private touch() {
        this.props.updatedAt = new Date()
    }

    static create(props: Optional<QuestionProps, 'createdAt' | 'updatedAt'>, id?: UniqueEntityId) {
        const question = new Question({
            ...props,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date()
        }, id)

        const isNewQuestion = !id

        if (isNewQuestion) {
            question.addDomainEvent(new QuestionCreatedEvent(question))
        }

        return question
    }
}