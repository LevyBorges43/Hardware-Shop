import { AnswerQuestion } from "../../enterprise/entities/answer-question.ts";
import type { PaginationParams } from "#src/core/repo/pagination-params.ts";

export interface AnswerQuestionRepository {
    findById(id: string): Promise<AnswerQuestion | null>
    save(answerQuestion: AnswerQuestion): Promise<void>
    delete(id: string): Promise<void>
    findManyAnswersByQuestionId(questionId: string, params: PaginationParams): Promise<AnswerQuestion[]>
}