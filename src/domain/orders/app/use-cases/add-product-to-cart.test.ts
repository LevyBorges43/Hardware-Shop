import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryCartRepository } from "#test/repo/in-memory-cart-repository.ts";
import { InMemoryProductGateway } from "#test/repo/in-memory-product-gateway.ts";
import { AddProductToCartUseCase } from "./add-prodcut-to-cart.ts";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";

let inMemoryCartRepository: InMemoryCartRepository
let inMemoryProductGateway: InMemoryProductGateway
let sut: AddProductToCartUseCase

describe('Add Product To Cart Use Case', () => {
  beforeEach(() => {
    inMemoryCartRepository = new InMemoryCartRepository()
    inMemoryProductGateway = new InMemoryProductGateway()
    sut = new AddProductToCartUseCase(inMemoryCartRepository, inMemoryProductGateway)
  })

  it('should be able to add a product to the cart', async () => {
    inMemoryProductGateway.products.push({
      id: 'product-1',
      sellerId: 'seller-1',
      name: 'RTX 4070',
      price: 1300,
      stock: 10,
    })

    const result = await sut.execute({
      userId: 'user-1',
      productId: 'product-1',
      quantity: 2
    })

    expect(result).toBeRight()
    expect(inMemoryCartRepository.carts).toHaveLength(1)
    expect(inMemoryCartRepository.carts[0].userId.toString()).toBe('user-1')
    expect(inMemoryCartRepository.carts[0].getTotalQuantity).toBe(2)
    expect(inMemoryCartRepository.carts[0].items.getItems()).toHaveLength(1)
    expect(inMemoryCartRepository.carts[0].totalValue).toBe(2600)
  })

  it('should be able to add a product to the cart and update the quantity if the product already exists', async () => {
    inMemoryProductGateway.products.push({
      id: 'product-1',
      sellerId: 'seller-1',
      name: 'RTX 4070',
      price: 1300,
      stock: 10,
    })

    await sut.execute({
      userId: 'user-1',
      productId: 'product-1',
      quantity: 2
    })

    const result = await sut.execute({
      userId: 'user-1',
      productId: 'product-1',
      quantity: 2
    })

    expect(result).toBeRight()
    expect(inMemoryCartRepository.carts).toHaveLength(1)
    expect(inMemoryCartRepository.carts[0].items.getItems()).toHaveLength(1)
    expect(inMemoryCartRepository.carts[0].getTotalQuantity).toBe(4)
    expect(inMemoryCartRepository.carts[0].totalValue).toBe(5200)
  })

  it('should not be able to add a non-existing product to the cart', async () => {
    const result = await sut.execute({
      userId: 'user-1',
      productId: 'invalid-product-id',
      quantity: 2
    })

    expect(result).toBeLeft()
    expect(inMemoryCartRepository.carts).toHaveLength(0)
  })

  it('should be able to add multiple products to the cart', async () => {
    inMemoryProductGateway.products.push(
      {
        id: 'product-1',
        sellerId: 'seller-1',
        name: 'RTX 4070',
        price: 1300,
        stock: 10,
      },
      {
        id: 'product-2',
        sellerId: 'seller-1',
        name: 'SSD NVMe 1TB',
        price: 500,
        stock: 10,
      },
    )

    await sut.execute({
      userId: 'user-1',
      productId: 'product-1',
      quantity: 1
    })

    const result = await sut.execute({
      userId: 'user-1',
      productId: 'product-2',
      quantity: 3
    })

    expect(result).toBeRight()
    expect(inMemoryCartRepository.carts).toHaveLength(1)
    expect(inMemoryCartRepository.carts[0].items.getItems()).toHaveLength(2)
    expect(inMemoryCartRepository.carts[0].getTotalQuantity).toBe(4)
    expect(inMemoryCartRepository.carts[0].totalValue).toBe(2800)
  })

  it('should not be able to add a product quantity greater than available stock', async () => {
    inMemoryProductGateway.products.push({
      id: 'product-1',
      sellerId: 'seller-1',
      name: 'RTX 4070',
      price: 1300,
      stock: 3,
    })

    const result = await sut.execute({
      userId: 'user-1',
      productId: 'product-1',
      quantity: 4
    })

    expect(result).toBeLeft()
    expect(result.value).toBeInstanceOf(InsufficientStockError)
    expect(inMemoryCartRepository.carts).toHaveLength(0)
  })

  it('should not be able to exceed available stock when adding to an existing cart item', async () => {
    inMemoryProductGateway.products.push({
      id: 'product-1',
      sellerId: 'seller-1',
      name: 'RTX 4070',
      price: 1300,
      stock: 3,
    })

    await sut.execute({
      userId: 'user-1',
      productId: 'product-1',
      quantity: 2
    })

    const result = await sut.execute({
      userId: 'user-1',
      productId: 'product-1',
      quantity: 2
    })

    expect(result).toBeLeft()
    expect(result.value).toBeInstanceOf(InsufficientStockError)
    expect(inMemoryCartRepository.carts[0].getTotalQuantity).toBe(2)
  })

  it('should not be able to allow a seller to add their own product to the cart', async () => {
    inMemoryProductGateway.products.push({
      id: 'product-1',
      sellerId: 'seller-1',
      name: 'RTX 4070',
      price: 1300,
      stock: 10,
    })

    const result = await sut.execute({
      userId: 'seller-1',
      productId: 'product-1',
      quantity: 1
    })

    expect(result).toBeLeft()
    expect(result.value).toBeInstanceOf(UserNotAllowedError)
    expect(inMemoryCartRepository.carts).toHaveLength(0)
  })
})
