import { describe, expect, it } from 'vitest'
import { UniqueEntityId } from '#src/core/unique-entity-id.ts'
import { CartProduct } from '#src/domain/orders/enterprise/entities/cart-product.ts'
import { OrderSplitter } from './order-splitter.ts'

describe('OrderSplitter', () => {
    it('should group items by seller and calculate total amount without creating orders yet', () => {
        const product1 = {
            id: 'product-1',
            sellerId: 'seller-1',
            name: 'Keyboard',
            price: 100,
            stock: 10,
        }
        const product2 = {
            id: 'product-2',
            sellerId: 'seller-2',
            name: 'Mouse',
            price: 50,
            stock: 10,
        }
        const product3 = {
            id: 'product-3',
            sellerId: 'seller-1',
            name: 'Headset',
            price: 200,
            stock: 10,
        }

        const { drafts, totalAmount } = OrderSplitter.splitBySeller('client-1', [
            {
                product: product1,
                cartItem: CartProduct.create({
                    productId: new UniqueEntityId(product1.id),
                    name: product1.name,
                    price: product1.price,
                    quantity: 2,
                }),
            },
            {
                product: product2,
                cartItem: CartProduct.create({
                    productId: new UniqueEntityId(product2.id),
                    name: product2.name,
                    price: product2.price,
                    quantity: 3,
                }),
            },
            {
                product: product3,
                cartItem: CartProduct.create({
                    productId: new UniqueEntityId(product3.id),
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
