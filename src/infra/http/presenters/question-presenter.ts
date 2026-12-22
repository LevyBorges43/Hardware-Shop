import { Question } from "#src/domain/marketplace/enterprise/entities/question.ts";

export class QuestionPresenter {
  static toHTTP(question: Question) {
    return {
      id: question.id.toString(),
      content: question.content,
      createdAt: question.createdAt.toISOString(),
    };
  }
}
