import { AnswerQuestion } from "#src/domain/marketplace/enterprise/entities/answer-question.ts";

export class AnswerPresenter {
  static toHTTP(answer: AnswerQuestion) {
    return {
      id: answer.id.toString(),
      productId: answer.productId.toString(),
      questionId: answer.questionId.toString(),
      content: answer.content,
      createdAt: answer.createdAt.toISOString(),
      updatedAt: answer.updatedAt?.toISOString() ?? null,
    };
  }
}
