import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryCartRepository } from "#test/repo/in-memory-cart-repository.ts";
import { InMemoryOrdersUserGateway } from "#test/repo/in-memory-orders-user-gateway.ts";
import { DeleteProductFromCartUseCase } from "./delete-product-from-cart.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { Cart } from "../../enterprise/entities/cart.ts";
import { CartProduct } from "../../enterprise/entities/cart-product.ts";

let inMemoryUserGateway: InMemoryOrdersUserGateway
let inMemoryCartRepository: InMemoryCartRepository
let sut: DeleteProductFromCartUseCase

describe('Delete Product From Cart Use Case', () => {
    beforeEach(() => {
        inMemoryUserGateway = new InMemoryOrdersUserGateway()
        inMemoryCartRepository = new InMemoryCartRepository()
        sut = new DeleteProductFromCartUseCase(inMemoryUserGateway, inMemoryCartRepository)
    })

    it('should be able to delete a product from the cart', async () => {
        inMemoryUserGateway.users.push({
            id: 'user-1',
            isSeller: false,
        })

        const cart = Cart.create({
            userId: new UniqueEntityId('user-1')
        })

        const cartProduct = CartProduct.create({
            productId: new UniqueEntityId('product-1'),
            name: 'Mouse',
            price: 1000,
            quantity: 2
        })

        cart.addItem(cartProduct)
        await inMemoryCartRepository.save(cart)

        const result = await sut.execute({
            userId: 'user-1',
            productId: 'product-1'
        })

        expect(result).toBeRight()
        expect(inMemoryCartRepository.carts[0].items.getItems()).toHaveLength(0)
    })

    it('should not be able to delete a product from non-existing user', async () => {
        const result = await sut.execute({
            userId: 'invalid-user',
            productId: 'product-1'
        })

        expect(result).toBeLeft()
    })
})
