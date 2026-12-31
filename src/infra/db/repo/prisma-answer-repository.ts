import { DomainEvents } from "#src/core/events/domain-events.ts";
import type { PaginationParams } from "#src/core/repo/pagination-params.ts";
import type { AnswerQuestionRepository } from "#src/domain/catalog/app/repo/answer-question-repository.ts";
import { AnswerQuestion } from "#src/domain/catalog/enterprise/entities/answer-question.ts";
import { db } from "../libs/prisma.ts";
import { PrismaAnswerMapper } from "../mappers/prisma-answer-mapper.ts";
import { OutboxEventMapper } from "../outbox/outbox-event-mapper.ts";
import { outboxRelay } from "../outbox/outbox-relay.ts";

export class PrismaAnswerRepository implements AnswerQuestionRepository {
    async save(answerQuestion: AnswerQuestion): Promise<void> {
        const data = PrismaAnswerMapper.toPrisma(answerQuestion)
        const hasEvents = answerQuestion.domainEvents.length > 0

        await db.$transaction(async (tx) => {
            await tx.answer.upsert({
                where: {
                    id: answerQuestion.id.toString(),
                },
                create: data,
                update: data,
            })

            for (const event of answerQuestion.domainEvents) {
                const outboxData = OutboxEventMapper.toOutbox(event)
                await tx.outbox.create({
                    data: outboxData,
                })
            }
        })

        DomainEvents.clearEventsForAggregate(answerQuestion.id)

        if (hasEvents) {
            outboxRelay.notify()
        }
    }
    
    async findById(id: string): Promise<AnswerQuestion | null> {
        const answer = await db.answer.findUnique({
            where: {
                id,
            },
        })

        if (!answer) return null

        return PrismaAnswerMapper.toDomain(answer)
    } 

    async delete(id: string): Promise<void> {
        await db.answer.delete({
            where: {
                id,
            },
        })
    }

    async findManyAnswersByQuestionId(questionId: string, params: PaginationParams): Promise<AnswerQuestion[]> {
        const answers = await db.answer.findMany({
            where: {
                questionId,
            },
            orderBy: {
                createdAt: "desc",
            },
            skip: (params.page - 1) * 20,
            take: 20,
        })

        return answers.map(PrismaAnswerMapper.toDomain)
    }
}
