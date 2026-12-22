import { Question } from "../../enterprise/entities/question.ts";
import type { PaginationParams } from "#src/core/repo/pagination-params.ts";

export interface QuestionRepository {
    save(commennt: Question): Promise<void>
    findById(id: string): Promise<Question | null>
    delete(question: Question): Promise<void>
    findManyQuestionsBySellerId(sellerId: string, params: PaginationParams): Promise<Question[]>
    findManyQuestionsByProductId(productId: string, params: PaginationParams): Promise<Question[]>

}