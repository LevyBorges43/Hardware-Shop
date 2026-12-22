import { describe, expect, it } from 'vitest'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { CartProduct } from '#src/domain/marketplace/enterprise/entities/cart-product.ts'
import { makeProduct } from '../../../../../test/factories/makeProduct.ts'
import { OrderSplitter } from './order-splitter.ts'

describe('OrderSplitter', () => {
    it('should group items by seller and calculate total amount without creating orders yet', () => {
        const product1 = makeProduct(
            { name: 'Keyboard', price: 100, authorId: new UniqueEntityId('seller-1') },
            new UniqueEntityId('product-1')
        )
        const product2 = makeProduct(
            { name: 'Mouse', price: 50, authorId: new UniqueEntityId('seller-2') },
            new UniqueEntityId('product-2')
        )
        const product3 = makeProduct(
            { name: 'Headset', price: 200, authorId: new UniqueEntityId('seller-1') },
            new UniqueEntityId('product-3')
        )

        const { drafts, totalAmount } = OrderSplitter.splitBySeller('client-1', [
            {
                product: product1,
                cartItem: CartProduct.create({
                    productId: product1.id,
                    name: product1.name,
                    price: product1.price,
                    quantity: 2,
                }),
            },
            {
                product: product2,
                cartItem: CartProduct.create({
                    productId: product2.id,
                    name: product2.name,
                    price: product2.price,
                    quantity: 3,
                }),
            },
            {
                product: product3,
                cartItem: CartProduct.create({
                    productId: product3.id,
                    name: product3.name,
                    price: product3.price,
                    quantity: 1,
                }),
            },
        ])

        expect(drafts).toHaveLength(2)
        expect(totalAmount).toBe(550)

        const orders = OrderSplitter.buildOrders(drafts)
        expect(orders).toHaveLength(2)
        expect(orders[0].sellerId.toString()).toBe('seller-1')
        expect(orders[0].items).toHaveLength(2)
        expect(orders[0].totalValue).toBe(400)
        expect(orders[1].sellerId.toString()).toBe('seller-2')
        expect(orders[1].items).toHaveLength(1)
        expect(orders[1].totalValue).toBe(150)
    })
})
