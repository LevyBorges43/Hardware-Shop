import { InMemoryCatalogUserGateway } from "#test/repo/in-memory-catalog-user-gateway.ts";
import { InMemoryQuestionRepository } from "#test/repo/in-memory-question-repository.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ListSellerProductQuestionsUseCase } from "./list-seller-product-questions.ts";
import { makeQuestion } from "#test/factories/makeQuestion.ts";

let inMemoryUserGateway: InMemoryCatalogUserGateway
let inMemoryQuestionRepository: InMemoryQuestionRepository
let sut: ListSellerProductQuestionsUseCase

describe('List Seller Product Questions Use Case', () => {
    beforeEach(() => {
        inMemoryUserGateway = new InMemoryCatalogUserGateway()
        inMemoryQuestionRepository = new InMemoryQuestionRepository()
        sut = new ListSellerProductQuestionsUseCase(inMemoryUserGateway, inMemoryQuestionRepository)
    })

    it('should be able to list questions.', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const sellerId = new UniqueEntityId('seller-1')

        const question1 = await makeQuestion({
            authorId: sellerId,
        })
        const question2 = await makeQuestion({
            authorId: sellerId,
        })
        const question3 = await makeQuestion({
            authorId: sellerId,
        })

        await inMemoryQuestionRepository.create(question1)
        await inMemoryQuestionRepository.create(question2)
        await inMemoryQuestionRepository.create(question3)

        const result = await sut.execute({
            userId: 'seller-1',
            page: 1
        })

        expect(result).toBeRight()
        if (result.isRight()) {
            expect(result.value.questions).toHaveLength(3)
        }
    })

    it('should not be able to list questions if user does not exists.', async () => {
        const result = await sut.execute({
            userId: 'user-does-not-exist',
            page: 1
        })

        expect(result).toBeLeft()
    })

    it('should not be able to list questions if user is not a seller.', async () => {
        inMemoryUserGateway.users.push({
            id: 'client-1',
            isSeller: false,
        })

        const result = await sut.execute({
            userId: 'client-1',
            page: 1
        })

        expect(result).toBeLeft()
    })
})
