import type { DomainEvent } from "#src/core/events/domain-event.ts";
import { AnswerQuestion } from "../entities/answer-question.ts";

export class AnswerQuestionsCreatedEvent implements DomainEvent {
    public ocurredAt: Date
    public answerQuestion: AnswerQuestion

    constructor(answerQuestion: AnswerQuestion) {
        this.answerQuestion = answerQuestion
        this.ocurredAt = new Date()
    }
    getAggregateId() {
        return this.answerQuestion.id
    }
}