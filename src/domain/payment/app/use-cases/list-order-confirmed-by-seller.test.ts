import { describe, it, expect, beforeEach } from 'vitest'
import { InMemoryOrderRepository } from '../../../../../test/repo/in-memory-order-repository.ts';
import { InMemoryProductsRepository } from '../../../../../test/repo/in-memory-product-repository.ts';
import { Order } from '../../enterprise/entities/order.ts';
import { OrderItem } from '../../enterprise/entities/order-item.ts';
import { UniqueEntityId } from '#src/core/unique-entity-id.ts';
import { makeProduct } from '../../../../../test/factories/makeProduct.ts';
import { ListOrderConfirmedBySellerUseCase } from './list-order-confirmed-by-seller.ts';

describe('List Confirmed Orders By Seller', () => {
    let orderRepository: InMemoryOrderRepository
    let productRepository: InMemoryProductsRepository
    let sut: ListOrderConfirmedBySellerUseCase

    beforeEach(() => {
        productRepository = new InMemoryProductsRepository()
        orderRepository = new InMemoryOrderRepository(productRepository)
        sut = new ListOrderConfirmedBySellerUseCase(orderRepository)
    })

    it('should be able to list confirmed orders for a specific seller', async () => {
        const sellerId = new UniqueEntityId('seller-1')

        const product1 = makeProduct({ authorId: sellerId }, new UniqueEntityId('product-1'))
        const product2 = makeProduct({ authorId: sellerId }, new UniqueEntityId('product-2'))
        await productRepository.create(product1)
        await productRepository.create(product2)

        const confirmedOrder1 = Order.create({
            sellerId,
            items: [
                OrderItem.create({
                    clientId: new UniqueEntityId('client-1'),
                    productId: new UniqueEntityId('product-1'),
                    productName: product1.name,
                    quantity: 1,
                    price: product1.price,
                })
            ],
            status: 'CONFIRMED'
        })

        const confirmedOrder2 = Order.create({
            sellerId,
            items: [
                OrderItem.create({
                    clientId: new UniqueEntityId('client-2'),
                    productId: new UniqueEntityId('product-2'),
                    productName: product2.name,
                    quantity: 2,
                    price: product2.price,
                })
            ],
            status: 'CONFIRMED'
        })

        await orderRepository.create(confirmedOrder1)
        await orderRepository.create(confirmedOrder2)

        const result = await sut.execute({ sellerId: 'seller-1' })

        expect(result).toBeRight()
        expect(result?.value?.orders).toHaveLength(2)
        expect(result?.value?.orders).toEqual(expect.arrayContaining([confirmedOrder1, confirmedOrder2]))
    })

    it('should not list orders that are not CONFIRMED', async () => {
        const sellerId = new UniqueEntityId('seller-1')

        const product = makeProduct({ authorId: sellerId }, new UniqueEntityId('product-1'))
        await productRepository.create(product)


        const pendingOrder = Order.create({
            sellerId,
            items: [
                OrderItem.create({
                    clientId: new UniqueEntityId('client-2'),
                    productId: new UniqueEntityId('product-1'),
                    productName: product.name,
                    quantity: 1,
                    price: product.price,
                })
            ],
            status: 'PENDING'
        })

        const canceledOrder = Order.create({
            sellerId,
            items: [
                OrderItem.create({
                    clientId: new UniqueEntityId('client-3'),
                    productId: new UniqueEntityId('product-1'),
                    productName: product.name,
                    quantity: 1,
                    price: product.price,
                })
            ],
            status: 'CANCELED'
        })

        const confirmedOrder = Order.create({
            sellerId,
            items: [
                OrderItem.create({
                    clientId: new UniqueEntityId('client-4'),
                    productId: new UniqueEntityId('product-1'),
                    productName: product.name,
                    quantity: 1,
                    price: product.price,
                })
            ],
            status: 'CONFIRMED'
        })

        await orderRepository.create(pendingOrder)
        await orderRepository.create(canceledOrder)
        await orderRepository.create(confirmedOrder)

        const result = await sut.execute({ sellerId: 'seller-1' })

        expect(result).toBeRight()
        expect(result?.value?.orders).toHaveLength(1)
        expect(result?.value?.orders[0]).toEqual(confirmedOrder)
    })

    it('should list confirmed orders even when seller has more than 20 products', async () => {
        const sellerId = new UniqueEntityId('seller-1')

        for (let i = 1; i <= 25; i++) {
            const product = makeProduct({ authorId: sellerId }, new UniqueEntityId(`product-${i}`))
            await productRepository.create(product)
        }

        const confirmedOrder = Order.create({
            sellerId,
            items: [
                OrderItem.create({
                    clientId: new UniqueEntityId('client-1'),
                    productId: new UniqueEntityId('product-25'),
                    productName: 'Product 25',
                    quantity: 1,
                    price: 100,
                })
            ],
            status: 'CONFIRMED'
        })

        await orderRepository.create(confirmedOrder)

        const result = await sut.execute({ sellerId: 'seller-1' })

        expect(result).toBeRight()
        expect(result?.value?.orders).toHaveLength(1)
        expect(result?.value?.orders[0]).toEqual(confirmedOrder)
    })

    it('should not list confirmed orders from other sellers', async () => {
        const productOtherSeller = makeProduct(
            { authorId: new UniqueEntityId('seller-2') },
            new UniqueEntityId('product-other')
        )
        await productRepository.create(productOtherSeller)

        const confirmedOrder = Order.create({
            sellerId: new UniqueEntityId('seller-2'),
            items: [
                OrderItem.create({
                    clientId: new UniqueEntityId('client-1'),
                    productId: new UniqueEntityId('product-other'),
                    productName: productOtherSeller.name,
                    quantity: 1,
                    price: productOtherSeller.price,
                })
            ],
            status: 'CONFIRMED'
        })

        await orderRepository.create(confirmedOrder)

        const result = await sut.execute({ sellerId: 'seller-1' })

        expect(result).toBeRight()
        expect(result?.value?.orders).toHaveLength(0)
    })

})
