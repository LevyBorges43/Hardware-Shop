import { AnswerQuestion, type AnswerQuestionProps } from "#src/domain/marketplace/enterprise/entities/answer-question.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export async function makeAnswerQuestion(override: Partial<AnswerQuestionProps> = {}) {
    const answerQuestion = AnswerQuestion.create({
        authorId: new UniqueEntityId(),
        productId: new UniqueEntityId(),
        questionId: new UniqueEntityId(),
        content: 'Ela tem 170W.',
        createdAt: new Date(),
        ...override
    })

    return answerQuestion
}