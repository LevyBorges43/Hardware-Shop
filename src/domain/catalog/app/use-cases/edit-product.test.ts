import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { InMemoryCatalogUserGateway } from "#test/repo/in-memory-catalog-user-gateway.ts";
import { EditProductUseCase } from "./edit-product.ts";
import { makeProduct } from "#test/factories/makeProduct.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { InMemoryProductAttachmentRepository } from "#test/repo/in-memory-product-attachment-repository.ts";
import { makeProductAttachment } from "#test/factories/make-product-attachment.ts";

let inMemoryUserGateway: InMemoryCatalogUserGateway
let inMemoryProductAttachmentRepository: InMemoryProductAttachmentRepository
let inMemoryProductsRepository: InMemoryProductsRepository
let sut: EditProductUseCase

describe('Edit Product Use Case', () => {
    beforeEach(() => {
        inMemoryUserGateway = new InMemoryCatalogUserGateway()
        inMemoryProductsRepository = new InMemoryProductsRepository()
        inMemoryProductAttachmentRepository = new InMemoryProductAttachmentRepository()
        sut = new EditProductUseCase(inMemoryUserGateway, inMemoryProductAttachmentRepository, inMemoryProductsRepository)
    })

    it('should be able to edit a product.', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const product = makeProduct({
            authorId: new UniqueEntityId('seller-1'),
        })

        await inMemoryProductsRepository.create(product)
        inMemoryProductAttachmentRepository.products.push(
            makeProductAttachment({
                productId: product.id,
                attachmentId: new UniqueEntityId('1')
            }),
            makeProductAttachment({
                productId: product.id,
                attachmentId: new UniqueEntityId('2')
            })
        )

        const editProduct = await sut.execute({
            authorId: 'seller-1',
            productId: product.id.toString(),
            category: 'GPU',
            specs: {
                vram: 8,
                tdp: 100,
                interface: 'PCIe 4.0',
                memoryType: 'GDDR6',
            },
            attachmentsIds: ['1', '3']
        })

        expect(editProduct).toBeRight()
        expect(inMemoryProductsRepository.products[0].attachments.currentItems).toHaveLength(2)

    })

    it('should not be able to edit a product with invalid user id.', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const product = makeProduct({
            authorId: new UniqueEntityId()
        })

        await inMemoryProductsRepository.create(product)

        const editProduct = await sut.execute({
            authorId: 'seller-1',
            productId: product.id.toString(),
            category: 'GPU',
            specs: {
                vram: 8,
                tdp: 100,
                interface: 'PCIe 4.0',
                memoryType: 'GDDR6',
            },
            attachmentsIds: ['1', '3']

        })

        expect(editProduct).toBeLeft()
    })

    it('should not be able to edit a category field without editing specs field.', async () => {
        inMemoryUserGateway.users.push({
            id: 'seller-1',
            isSeller: true,
        })

        const product = makeProduct({
            authorId: new UniqueEntityId('seller-1')
        })

        await inMemoryProductsRepository.create(product)

        const editProduct = await sut.execute({
            authorId: 'seller-1',
            productId: product.id.toString(),
            category: 'CPU',
            attachmentsIds: ['1', '3']
        })

        expect(editProduct).toBeLeft()
    })

})
