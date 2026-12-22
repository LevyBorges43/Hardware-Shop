import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CheckoutUseCase } from './checkout.ts'
import { InMemoryOrderRepository } from '../../../../../test/repo/in-memory-order-repository.ts';
import { InMemoryPaymentGateway } from '../../../../../test/repo/in-memory-payment-gateway.ts';
import { InMemoryProductsRepository } from '../../../../../test/repo/in-memory-product-repository.ts';
import { InMemoryCartRepository } from '../../../../../test/repo/in-memory-cart-repository.ts';
import { makeProduct } from '../../../../../test/factories/makeProduct.ts';
import { UniqueEntityId } from '#src/core/unique-entity-id.ts';
import { ResourceNotFoundError } from '#src/core/errors/resource-not-found-error.ts';
import { InsufficientStockError } from '#src/core/errors/insufficient-stock-error.ts';
import { PriceMismatchError } from '#src/core/errors/price-mismatch-error.ts';
import { PaymentConfigurationError } from '#src/core/errors/payment-configuration-error.ts';
import { PaymentDeclinedError } from '#src/core/errors/payment-declined-error.ts';
import { Cart } from '#src/domain/marketplace/enterprise/entities/cart.ts';
import { CartProduct } from '#src/domain/marketplace/enterprise/entities/cart-product.ts';

describe('Checkout', () => {
    let orderRepository: InMemoryOrderRepository
    let paymentGateway: InMemoryPaymentGateway
    let productRepository: InMemoryProductsRepository
    let cartRepository: InMemoryCartRepository
    let sut: CheckoutUseCase

    function seedProduct(
        price: number,
        stock = 10,
        id = 'product-1',
        name = 'Sample Product',
        authorId = 'seller-1'
    ) {
        const product = makeProduct(
            { price, stock, name, authorId: new UniqueEntityId(authorId) },
            new UniqueEntityId(id)
        )
        productRepository.products.push(product)
        return product
    }

    function seedCart(
        items: { productId: string; name?: string; price: number; quantity: number }[],
        userId = 'client-1'
    ) {
        const cart = Cart.create({
            userId: new UniqueEntityId(userId),
        })
        for (const item of items) {
            cart.addItem(
                CartProduct.create({
                    productId: new UniqueEntityId(item.productId),
                    name: item.name ?? 'Sample Product',
                    price: item.price,
                    quantity: item.quantity,
                })
            )
        }
        cartRepository.carts.push(cart)
        return cart
    }

    beforeEach(() => {
        orderRepository = new InMemoryOrderRepository()
        paymentGateway = new InMemoryPaymentGateway()
        productRepository = new InMemoryProductsRepository()
        cartRepository = new InMemoryCartRepository()
        sut = new CheckoutUseCase(
            orderRepository,
            paymentGateway,
            productRepository,
            cartRepository
        )
    })

    it('should be able to create a PENDING order when payment succeeds', async () => {
        seedProduct(100, 10)
        seedCart([{ productId: 'product-1', price: 100, quantity: 2 }])

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeRight()
        if (result.isLeft()) return
        const { orders } = result.value

        expect(orders).toHaveLength(1)
        expect(orders[0].sellerId.toString()).toBe('seller-1')
        expect(orders[0]['props'].status).toBe('PENDING')
        expect(orders[0].items[0].price).toBe(100)
        expect(orderRepository.items).toHaveLength(1)
        expect(orderRepository.items[0]['props'].status).toBe('PENDING')
    })

    it('should be able to checkout multiple items from the cart', async () => {
        const product1 = seedProduct(100, 10, 'product-1', 'Keyboard')
        const product2 = seedProduct(50, 5, 'product-2', 'Mouse')
        seedCart([
            { productId: 'product-1', name: 'Keyboard', price: 100, quantity: 2 },
            { productId: 'product-2', name: 'Mouse', price: 50, quantity: 3 },
        ])

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeRight()
        if (result.isLeft()) return
        const { orders } = result.value

        expect(orders).toHaveLength(1)
        expect(orders[0].items).toHaveLength(2)
        expect(orders[0].totalValue).toBe(350)
        expect(product1.stock).toBe(8)
        expect(product2.stock).toBe(2)
    })

    it('should split checkout into one order per seller when cart has products from multiple sellers', async () => {
        const product1 = seedProduct(100, 10, 'product-1', 'Keyboard', 'seller-1')
        const product2 = seedProduct(50, 5, 'product-2', 'Mouse', 'seller-2')
        const processSpy = vi.spyOn(paymentGateway, 'processPayment')

        seedCart([
            { productId: 'product-1', name: 'Keyboard', price: 100, quantity: 2 },
            { productId: 'product-2', name: 'Mouse', price: 50, quantity: 3 },
        ])

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeRight()
        if (result.isLeft()) return
        const { orders } = result.value

        expect(orders).toHaveLength(2)
        expect(orderRepository.items).toHaveLength(2)
        expect(processSpy).toHaveBeenCalledOnce()
        expect(processSpy).toHaveBeenCalledWith(350, 'pm_card_valid')

        const seller1Order = orders.find((o) => o.sellerId.toString() === 'seller-1')
        const seller2Order = orders.find((o) => o.sellerId.toString() === 'seller-2')

        expect(seller1Order?.items).toHaveLength(1)
        expect(seller1Order?.totalValue).toBe(200)
        expect(seller2Order?.items).toHaveLength(1)
        expect(seller2Order?.totalValue).toBe(150)
        expect(product1.stock).toBe(8)
        expect(product2.stock).toBe(2)
    })

    it('should be able to calculate the correct total value from cart items', async () => {
        seedProduct(100, 10)
        seedCart([{ productId: 'product-1', price: 100, quantity: 2 }])

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeRight()
        if (result.isLeft()) return
        const { orders } = result.value

        expect(orders[0].totalValue).toBe(200)
    })

    it('should return PaymentDeclinedError and not persist orders when payment is declined', async () => {
        seedProduct(200, 10)
        seedCart([{ productId: 'product-1', price: 200, quantity: 1 }])
        paymentGateway.shouldFail = true

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_declined'
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(PaymentDeclinedError)
        expect(orderRepository.items).toHaveLength(0)
    })

    it('should be able to persist the order to the repository on success', async () => {
        seedProduct(75, 10)
        seedCart([{ productId: 'product-1', price: 75, quantity: 4 }])

        await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(orderRepository.items).toHaveLength(1)
    })

    it('should be able to forward the correct amount and paymentMethodId to the payment gateway', async () => {
        seedProduct(120, 10)
        seedCart([{ productId: 'product-1', price: 120, quantity: 2 }])
        const processSpy = vi.spyOn(paymentGateway, 'processPayment')

        await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_test_123'
        })

        expect(processSpy).toHaveBeenCalledOnce()
        expect(processSpy).toHaveBeenCalledWith(240, 'pm_test_123')
    })

    it('should only persist orders after payment succeeds', async () => {
        seedProduct(50, 10)
        seedCart([{ productId: 'product-1', price: 50, quantity: 1 }])
        let ordersDuringPayment = -1

        vi.spyOn(paymentGateway, 'processPayment').mockImplementationOnce(
            async (_amount, _paymentMethodId) => {
                ordersDuringPayment = orderRepository.items.length
                return { transactionId: 'txn_spy' }
            }
        )

        await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(ordersDuringPayment).toBe(0)
        expect(orderRepository.items).toHaveLength(1)
        expect(orderRepository.items[0]['props'].status).toBe('PENDING')
    })

    it('should not be able to checkout when cart does not exist', async () => {
        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
        expect(orderRepository.items).toHaveLength(0)
    })

    it('should not be able to checkout when cart is empty', async () => {
        seedCart([])

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
        expect(orderRepository.items).toHaveLength(0)
    })

    it('should not be able to checkout a non-existing product', async () => {
        seedCart([{ productId: 'product-1', price: 100, quantity: 1 }])

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(ResourceNotFoundError)
        expect(orderRepository.items).toHaveLength(0)
    })

    it('should not be able to checkout a quantity greater than available stock', async () => {
        seedProduct(100, 2)
        seedCart([{ productId: 'product-1', price: 100, quantity: 3 }])
        const processSpy = vi.spyOn(paymentGateway, 'processPayment')

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(InsufficientStockError)
        expect(orderRepository.items).toHaveLength(0)
        expect(processSpy).not.toHaveBeenCalled()
    })

    it('should not be able to checkout with a manipulated price', async () => {
        const product = seedProduct(100, 10)
        seedCart([{ productId: 'product-1', price: 1, quantity: 1 }])
        const processSpy = vi.spyOn(paymentGateway, 'processPayment')

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(PriceMismatchError)
        expect(orderRepository.items).toHaveLength(0)
        expect(processSpy).not.toHaveBeenCalled()
        expect(product.stock).toBe(10)
    })

    it('should decrement product stock when payment succeeds', async () => {
        const product = seedProduct(100, 10)
        seedCart([{ productId: 'product-1', price: 100, quantity: 3 }])

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid'
        })

        expect(result).toBeRight()
        expect(product.stock).toBe(7)
    })

    it('should restore stock for all products when payment fails', async () => {
        const product1 = seedProduct(100, 10, 'product-1', 'Keyboard')
        const product2 = seedProduct(50, 5, 'product-2', 'Mouse')
        seedCart([
            { productId: 'product-1', name: 'Keyboard', price: 100, quantity: 3 },
            { productId: 'product-2', name: 'Mouse', price: 50, quantity: 2 },
        ])
        paymentGateway.shouldFail = true

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_declined'
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(PaymentDeclinedError)
        expect(product1.stock).toBe(10)
        expect(product2.stock).toBe(5)
    })

    it('should return PaymentConfigurationError and restore stock without persisting orders when payment gateway has a configuration error', async () => {
        const product = seedProduct(100, 10)
        seedCart([{ productId: 'product-1', price: 100, quantity: 2 }])

        vi.spyOn(paymentGateway, 'processPayment').mockRejectedValueOnce(
            new PaymentConfigurationError()
        )

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(PaymentConfigurationError)
        expect(result.value.message).toBe(
            'Payment processing failed due to a missing or invalid Stripe API key.'
        )
        expect(orderRepository.items).toHaveLength(0)
        expect(product.stock).toBe(10)
    })

    it('should clear cart items when payment succeeds', async () => {
        seedProduct(100, 10, 'product-1', 'Keyboard')
        seedProduct(50, 5, 'product-2', 'Mouse')
        seedCart([
            { productId: 'product-1', name: 'Keyboard', price: 100, quantity: 2 },
            { productId: 'product-2', name: 'Mouse', price: 50, quantity: 1 },
        ])
        const saveSpy = vi.spyOn(cartRepository, 'save')

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeRight()
        const cart = await cartRepository.findByExistingCart('client-1')
        expect(cart?.items.getItems()).toHaveLength(0)
        expect(saveSpy).toHaveBeenCalledOnce()
    })

    it('should keep cart items when payment fails', async () => {
        seedProduct(100, 10, 'product-1', 'Keyboard')
        seedCart([{ productId: 'product-1', name: 'Keyboard', price: 100, quantity: 2 }])
        paymentGateway.shouldFail = true

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_declined',
        })

        expect(result).toBeLeft()
        const cart = await cartRepository.findByExistingCart('client-1')
        expect(cart?.items.getItems()).toHaveLength(1)
    })

    it('should not cancel orders or rollback stock if clearing cart fails after payment succeeds', async () => {
        const product = seedProduct(100, 10, 'product-1', 'Keyboard')
        seedCart([{ productId: 'product-1', name: 'Keyboard', price: 100, quantity: 2 }])
        vi.spyOn(cartRepository, 'save').mockRejectedValueOnce(new Error('DB error'))
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeRight()
        expect(orderRepository.items).toHaveLength(1)
        expect(orderRepository.items[0]['props'].status).toBe('PENDING')
        expect(product.stock).toBe(8)
        expect(consoleErrorSpy).toHaveBeenCalledOnce()
        consoleErrorSpy.mockRestore()
    })

    it('should rollback already decremented stock if a concurrent checkout depletes stock mid-reservation', async () => {
        const product1 = seedProduct(100, 10, 'product-1', 'Keyboard')
        const product2 = seedProduct(50, 5, 'product-2', 'Mouse')
        seedCart([
            { productId: 'product-1', name: 'Keyboard', price: 100, quantity: 3 },
            { productId: 'product-2', name: 'Mouse', price: 50, quantity: 2 },
        ])
        const processSpy = vi.spyOn(paymentGateway, 'processPayment')

        const originalDecrement = productRepository.decrementStock.bind(productRepository)
        vi.spyOn(productRepository, 'decrementStock').mockImplementation(async (productId, quantity) => {
            if (productId === 'product-2') {
                product2.stock = 1
            }
            return originalDecrement(productId, quantity)
        })

        const result = await sut.execute({
            clientId: 'client-1',
            paymentMethodId: 'pm_card_valid',
        })

        expect(result).toBeLeft()
        if (result.isRight()) return

        expect(result.value).toBeInstanceOf(InsufficientStockError)
        expect(product1.stock).toBe(10)
        expect(product2.stock).toBe(1)
        expect(processSpy).not.toHaveBeenCalled()
        expect(orderRepository.items).toHaveLength(0)
    })
})
