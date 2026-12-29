import { beforeEach, describe, expect, it } from 'vitest'
import { InsufficientStockError } from '#src/core/errors/insufficient-stock-error.ts'
import { InMemoryProductGateway } from '#test/repo/in-memory-product-gateway.ts'
import { StockReservationService } from './stock-reservation-service.ts'

describe('StockReservationService', () => {
    let productGateway: InMemoryProductGateway
    let sut: StockReservationService

    beforeEach(() => {
        productGateway = new InMemoryProductGateway()
        sut = new StockReservationService(productGateway)
    })

    it('should reserve stock for all items when available', async () => {
        const product1 = { id: 'product-1', sellerId: 'seller-1', name: 'Keyboard', price: 100, stock: 10 }
        const product2 = { id: 'product-2', sellerId: 'seller-1', name: 'Mouse', price: 50, stock: 5 }
        productGateway.products.push(product1, product2)

        const result = await sut.reserve([
            { productId: 'product-1', quantity: 3 },
            { productId: 'product-2', quantity: 2 },
        ])

        expect(result).toBeRight()
        expect(product1.stock).toBe(7)
        expect(product2.stock).toBe(3)
    })

    it('should rollback previously reserved items when a subsequent item has insufficient stock', async () => {
        const product1 = { id: 'product-1', sellerId: 'seller-1', name: 'Keyboard', price: 100, stock: 10 }
        const product2 = { id: 'product-2', sellerId: 'seller-1', name: 'Mouse', price: 50, stock: 1 }
        productGateway.products.push(product1, product2)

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
        const product = { id: 'product-1', sellerId: 'seller-1', name: 'Keyboard', price: 100, stock: 7 }
        productGateway.products.push(product)

        await sut.release([{ productId: 'product-1', quantity: 3 }])

        expect(product.stock).toBe(10)
    })
})
