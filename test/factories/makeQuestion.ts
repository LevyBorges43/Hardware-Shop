import { Question, type QuestionProps } from "#src/domain/marketplace/enterprise/entities/question.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

export async function makeQuestion(override: Partial<QuestionProps> = {}) {
    const question = Question.create({
        authorId: new UniqueEntityId(),
        productId: new UniqueEntityId(),
        content: 'Qual é a voltagem dessa placa?',
        createdAt: new Date(),
        ...override
    })

    return question
}