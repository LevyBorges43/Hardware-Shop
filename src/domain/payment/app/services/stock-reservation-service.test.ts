import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { InsufficientStockError } from '#src/core/errors/insufficient-stock-error.ts'
import { makeProduct } from '../../../../../test/factories/makeProduct.ts'
import { InMemoryProductsRepository } from '../../../../../test/repo/in-memory-product-repository.ts'
import { StockReservationService } from './stock-reservation-service.ts'

describe('StockReservationService', () => {
    let productRepository: InMemoryProductsRepository
    let sut: StockReservationService

    beforeEach(() => {
        productRepository = new InMemoryProductsRepository()
        sut = new StockReservationService(productRepository)
    })

    it('should reserve stock for all items when available', async () => {
        const product1 = makeProduct({ stock: 10 }, new UniqueEntityId('product-1'))
        const product2 = makeProduct({ stock: 5 }, new UniqueEntityId('product-2'))
        productRepository.products.push(product1, product2)

        const result = await sut.reserve([
            { productId: 'product-1', quantity: 3 },
            { productId: 'product-2', quantity: 2 },
        ])

        expect(result).toBeRight()
        expect(product1.stock).toBe(7)
        expect(product2.stock).toBe(3)
    })

    it('should rollback previously reserved items when a subsequent item has insufficient stock', async () => {
        const product1 = makeProduct({ stock: 10 }, new UniqueEntityId('product-1'))
        const product2 = makeProduct({ stock: 1 }, new UniqueEntityId('product-2'))
        productRepository.products.push(product1, product2)

        const result = await sut.reserve([
            { productId: 'product-1', quantity: 3 },
            { productId: 'product-2', quantity: 2 },
        ])

        expect(result).toBeLeft()
        if (result.isRight()) return
        expect(result.value).toBeInstanceOf(InsufficientStockError)
        expect(product1.stock).toBe(10)
        expect(product2.stock).toBe(1)
    })

    it('should release reserved stock back to products', async () => {
        const product = makeProduct({ stock: 7 }, new UniqueEntityId('product-1'))
        productRepository.products.push(product)

        await sut.release([{ productId: 'product-1', quantity: 3 }])

        expect(product.stock).toBe(10)
    })
})
