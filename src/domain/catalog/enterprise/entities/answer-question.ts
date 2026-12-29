import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { Optional } from "#src/core/types/optional.ts";
import { AggregateRoot } from "#src/core/entities/aggregate-root.ts";
import { AnswerQuestionsCreatedEvent } from "../events/answer-question-created.ts";

export interface AnswerQuestionProps {
    id?: UniqueEntityId;
    authorId: UniqueEntityId;
    productId: UniqueEntityId
    questionId: UniqueEntityId;
    content: string;
    createdAt: Date;
    updatedAt?: Date;
}

export class AnswerQuestion extends AggregateRoot<AnswerQuestionProps> {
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

    get questionId() {
        return this.props.questionId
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

    static create(props: Optional<AnswerQuestionProps, 'createdAt' | 'updatedAt'>, id?: UniqueEntityId) {
        const answerQuestion = new AnswerQuestion({
            ...props,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date()
        }, id)


        const isNewAnswerQuestion = !id

        if (isNewAnswerQuestion) {
            answerQuestion.addDomainEvent(new AnswerQuestionsCreatedEvent(answerQuestion))
        }

        return answerQuestion

    }



}
