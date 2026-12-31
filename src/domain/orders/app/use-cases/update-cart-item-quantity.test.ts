import { beforeEach, describe, expect, it } from "vitest";
import { InsufficientStockError } from "#src/core/errors/insufficient-stock-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { InMemoryCartRepository } from "#test/repo/in-memory-cart-repository.ts";
import { InMemoryProductGateway } from "#test/repo/in-memory-product-gateway.ts";
import { Cart } from "../../enterprise/entities/cart.ts";
import { CartProduct } from "../../enterprise/entities/cart-product.ts";
import { UpdateCartItemQuantityUseCase } from "./update-cart-item-quantity.ts";

let inMemoryCartRepository: InMemoryCartRepository;
let inMemoryProductGateway: InMemoryProductGateway;
let sut: UpdateCartItemQuantityUseCase;

describe("Update Cart Item Quantity Use Case", () => {
  beforeEach(() => {
    inMemoryCartRepository = new InMemoryCartRepository();
    inMemoryProductGateway = new InMemoryProductGateway();
    sut = new UpdateCartItemQuantityUseCase(
      inMemoryCartRepository,
      inMemoryProductGateway,
    );
  });

  it("should be able to increase the quantity of a product in the cart", async () => {
    inMemoryProductGateway.products.push({
      id: "product-1",
      sellerId: "seller-1",
      name: "RTX 4070",
      price: 450000,
      stock: 10,
    });

    const cart = Cart.create({
      userId: new UniqueEntityId("user-1"),
    });
    cart.addItem(
      CartProduct.create({
        productId: new UniqueEntityId("product-1"),
        name: "RTX 4070",
        price: 450000,
        quantity: 2,
      }),
    );
    await inMemoryCartRepository.save(cart);

    const result = await sut.execute({
      userId: "user-1",
      productId: "product-1",
      quantity: 5,
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.cart.getTotalQuantity).toBe(5);
      expect(result.value.cart.totalValue).toBe(2250000);
    }
  });

  it("should be able to decrease the quantity of a product in the cart", async () => {
    inMemoryProductGateway.products.push({
      id: "product-1",
      sellerId: "seller-1",
      name: "RTX 4070",
      price: 450000,
      stock: 10,
    });

    const cart = Cart.create({
      userId: new UniqueEntityId("user-1"),
    });
    cart.addItem(
      CartProduct.create({
        productId: new UniqueEntityId("product-1"),
        name: "RTX 4070",
        price: 450000,
        quantity: 4,
      }),
    );
    await inMemoryCartRepository.save(cart);

    const result = await sut.execute({
      userId: "user-1",
      productId: "product-1",
      quantity: 1,
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.cart.getTotalQuantity).toBe(1);
      expect(result.value.cart.totalValue).toBe(450000);
    }
  });

  it("should sync the latest product price when updating quantity", async () => {
    inMemoryProductGateway.products.push({
      id: "product-1",
      sellerId: "seller-1",
      name: "RTX 4070",
      price: 480000,
      stock: 10,
    });

    const cart = Cart.create({
      userId: new UniqueEntityId("user-1"),
    });
    cart.addItem(
      CartProduct.create({
        productId: new UniqueEntityId("product-1"),
        name: "RTX 4070",
        price: 450000,
        quantity: 2,
      }),
    );
    await inMemoryCartRepository.save(cart);

    const result = await sut.execute({
      userId: "user-1",
      productId: "product-1",
      quantity: 3,
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.cart.totalValue).toBe(1440000);
    }
  });

  it("should remove the item from the cart when quantity is set to 0", async () => {
    const cart = Cart.create({
      userId: new UniqueEntityId("user-1"),
    });
    cart.addItem(
      CartProduct.create({
        productId: new UniqueEntityId("product-1"),
        name: "RTX 4070",
        price: 450000,
        quantity: 2,
      }),
    );
    await inMemoryCartRepository.save(cart);

    const result = await sut.execute({
      userId: "user-1",
      productId: "product-1",
      quantity: 0,
    });

    expect(result).toBeRight();
    expect(inMemoryCartRepository.carts[0].items.getItems()).toHaveLength(0);
    expect(inMemoryCartRepository.carts[0].getTotalQuantity).toBe(0);
    expect(inMemoryCartRepository.carts[0].totalValue).toBe(0);
  });

  it("should not allow setting quantity greater than available stock", async () => {
    inMemoryProductGateway.products.push({
      id: "product-1",
      sellerId: "seller-1",
      name: "RTX 4070",
      price: 450000,
      stock: 3,
    });

    const cart = Cart.create({
      userId: new UniqueEntityId("user-1"),
    });
    cart.addItem(
      CartProduct.create({
        productId: new UniqueEntityId("product-1"),
        name: "RTX 4070",
        price: 450000,
        quantity: 2,
      }),
    );
    await inMemoryCartRepository.save(cart);

    const result = await sut.execute({
      userId: "user-1",
      productId: "product-1",
      quantity: 4,
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(InsufficientStockError);
    expect(inMemoryCartRepository.carts[0].getTotalQuantity).toBe(2);
  });

  it("should return ResourceNotFoundError when cart does not exist", async () => {
    const result = await sut.execute({
      userId: "user-without-cart",
      productId: "product-1",
      quantity: 2,
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it("should return ResourceNotFoundError when product is not in the cart", async () => {
    const cart = Cart.create({
      userId: new UniqueEntityId("user-1"),
    });
    await inMemoryCartRepository.save(cart);

    const result = await sut.execute({
      userId: "user-1",
      productId: "product-1",
      quantity: 2,
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it("should return ResourceNotFoundError when product no longer exists and quantity > 0", async () => {
    const cart = Cart.create({
      userId: new UniqueEntityId("user-1"),
    });
    cart.addItem(
      CartProduct.create({
        productId: new UniqueEntityId("deleted-product"),
        name: "Old GPU",
        price: 100000,
        quantity: 1,
      }),
    );
    await inMemoryCartRepository.save(cart);

    const result = await sut.execute({
      userId: "user-1",
      productId: "deleted-product",
      quantity: 2,
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
