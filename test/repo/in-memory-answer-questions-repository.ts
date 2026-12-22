import type { AnswerQuestionRepository } from "#src/domain/marketplace/app/repo/answer-question-repository.ts";
import { AnswerQuestion } from "#src/domain/marketplace/enterprise/entities/answer-question.ts";
import type { PaginationParams } from "#src/core/repo/pagination-params.ts";
import { DomainEvents } from "#src/core/events/domain-events.ts";

export class InMemoryAnswerQuestionsRepository implements AnswerQuestionRepository {
    public answerQuestion: AnswerQuestion[] = []

    async findById(id: string): Promise<AnswerQuestion | null> {
        const answerQuestion = this.answerQuestion.find(answerQuestion => answerQuestion.id.toString() === id)

        if (!answerQuestion) {
            return null
        }
        return answerQuestion
    }

    async delete(id: string): Promise<void> {
        const answerQuestion = this.answerQuestion.find(answerQuestion => answerQuestion.id.toString() === id)

        if (!answerQuestion) {
            return
        }

        this.answerQuestion.splice(this.answerQuestion.indexOf(answerQuestion), 1)
    }

    async findManyAnswersByQuestionId(questionId: string, { page }: PaginationParams): Promise<AnswerQuestion[]> {
        const answerQuestion = this.answerQuestion.filter(answerQuestion => answerQuestion.questionId.toString() === questionId)
            .slice((page - 1) * 20, page * 20)

        return answerQuestion
    }

    async save(answerQuestion: AnswerQuestion): Promise<void> {
        this.answerQuestion.push(answerQuestion)
        DomainEvents.dispatchEventsForAggregate(answerQuestion.id)
    }

}