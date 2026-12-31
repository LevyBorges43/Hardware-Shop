import { DomainEvents } from "#src/core/events/domain-events.ts";
import type { QuestionRepository } from "#src/domain/catalog/app/repo/question-repository.ts";
import { Question } from "#src/domain/catalog/enterprise/entities/question.ts";
import { db } from "../libs/prisma.ts";
import { PrismaQuestionMapper } from "../mappers/prisma-question-mapper.ts";
import { OutboxEventMapper } from "../outbox/outbox-event-mapper.ts";
import { outboxRelay } from "../outbox/outbox-relay.ts";
import type { PaginationParams } from "#src/core/repo/pagination-params.ts";

export class PrismaQuestionRepository implements QuestionRepository {
    async save(question: Question): Promise<void> {
        const data = PrismaQuestionMapper.toPrisma(question);
        const hasEvents = question.domainEvents.length > 0;

        await db.$transaction(async (tx) => {
            await tx.question.upsert({
                where: {
                    id: question.id.toString(),
                },
                create: data,
                update: data,
            });

            for (const event of question.domainEvents) {
                const outboxData = OutboxEventMapper.toOutbox(event);
                await tx.outbox.create({
                    data: outboxData,
                });
            }
        });

        DomainEvents.clearEventsForAggregate(question.id);

        if (hasEvents) {
            outboxRelay.notify();
        }
    }

    async findById(id: string): Promise<Question | null> {
        const question = await db.question.findUnique({
            where: {
                id,
            },
        });

        if (!question) return null;

        return PrismaQuestionMapper.toDomain(question);
    }

    async delete(question: Question): Promise<void> {
        await db.question.delete({
            where: {
                id: question.id.toString(),
            },
        });
    }

    async findManyQuestionsBySellerId(sellerId: string, params: PaginationParams): Promise<Question[]> {
        const questions = await db.question.findMany({
            where: {
                product: {
                    authorId: sellerId,
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            skip: (params.page - 1) * 20,
            take: 20,
        });

        return questions.map(PrismaQuestionMapper.toDomain);
    }

    async findManyQuestionsByProductId(productId: string, params: PaginationParams): Promise<Question[]> {
        const questions = await db.question.findMany({
            where: {
                productId,
            },
            orderBy: {
                createdAt: "desc",
            },
            skip: (params.page - 1) * 20,
            take: 20,
        });

        return questions.map(PrismaQuestionMapper.toDomain);
    }
}