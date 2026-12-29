import { beforeEach, describe, expect, it } from 'vitest'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { InsufficientStockError } from '#src/core/errors/insufficient-stock-error.ts'
import { PriceMismatchError } from '#src/core/errors/price-mismatch-error.ts'
import { ResourceNotFoundError } from '#src/core/errors/resource-not-found-error.ts'
import { CartProduct } from '#src/domain/orders/enterprise/entities/cart-product.ts'
import { InMemoryProductGateway } from '#test/repo/in-memory-product-gateway.ts'
import { CartCheckoutValidator } from './cart-checkout-validator.ts'

describe('CartCheckoutValidator', () => {
    let productGateway: InMemoryProductGateway
    let sut: CartCheckoutValidator

    beforeEach(() => {
        productGateway = new InMemoryProductGateway()
        sut = new CartCheckoutValidator(productGateway)
    })

    it('should validate all cart items when products exist with matching price and stock', async () => {
        productGateway.products.push({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'Keyboard',
            price: 100,
            stock: 5,
        })

        const result = await sut.validate([
            CartProduct.create({
                productId: new UniqueEntityId('product-1'),
                name: 'Keyboard',
                price: 100,
                quantity: 2,
            }),
        ])

        expect(result).toBeRight()
        if (result.isLeft()) return
        expect(result.value).toHaveLength(1)
        expect(result.value[0].product.id).toBe('product-1')
    })

    it('should return ResourceNotFoundError when a product does not exist', async () => {
        const result = await sut.validate([
            CartProduct.create({
                productId: new UniqueEntityId('missing-product'),
                name: 'Missing',
                price: 100,
                quantity: 1,
            }),
        ])

        expect(result).toBeLeft()
        if (result.isRight()) return
        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
    })

    it('should return InsufficientStockError when requested quantity exceeds stock', async () => {
        productGateway.products.push({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'Keyboard',
            price: 100,
            stock: 1,
        })

        const result = await sut.validate([
            CartProduct.create({
                productId: new UniqueEntityId('product-1'),
                name: 'Keyboard',
                price: 100,
                quantity: 2,
            }),
        ])

        expect(result).toBeLeft()
        if (result.isRight()) return
        expect(result.value).toBeInstanceOf(InsufficientStockError)
    })

    it('should return PriceMismatchError when cart item price differs from product price', async () => {
        productGateway.products.push({
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'Keyboard',
            price: 100,
            stock: 5,
        })

        const result = await sut.validate([
            CartProduct.create({
                productId: new UniqueEntityId('product-1'),
                name: 'Keyboard',
                price: 50,
                quantity: 1,
            }),
        ])

        expect(result).toBeLeft()
        if (result.isRight()) return
        expect(result.value).toBeInstanceOf(PriceMismatchError)
    })
})
