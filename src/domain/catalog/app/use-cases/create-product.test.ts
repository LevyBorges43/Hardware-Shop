import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryProductsRepository } from "#test/repo/in-memory-product-repository.ts";
import { InMemoryCatalogUserGateway } from "#test/repo/in-memory-catalog-user-gateway.ts";
import { CreateProductUseCase } from "./create-product.ts";

let inMemoryUserGateway: InMemoryCatalogUserGateway;
let inMemoryProductsRepository: InMemoryProductsRepository;
let sut: CreateProductUseCase;

describe("Create Product Use Case", () => {
  beforeEach(() => {
    inMemoryUserGateway = new InMemoryCatalogUserGateway();
    inMemoryProductsRepository = new InMemoryProductsRepository();
    sut = new CreateProductUseCase(
      inMemoryUserGateway,
      inMemoryProductsRepository,
    );
  });

  it("should be able to create a product", async () => {
    inMemoryUserGateway.users.push({
      id: "seller-1",
      isSeller: true,
    });

    const CreateProduct = await sut.execute({
      userId: "seller-1",
      name: "RTX 3060",
      price: 1300,
      stock: 10,
      description: "Placa de vídeo de excelente custo-benefício para Full HD.",
      category: "GPU",
      specs: {
        vram: 12,
        tdp: 170,
        interface: "PCIe 4.0",
      },
      attachmentsIds: ["1", "2"],
    });

    expect(CreateProduct).toBeRight();
    expect(inMemoryProductsRepository.products).toHaveLength(1);
    expect(
      inMemoryProductsRepository.products[0].attachments.currentItems,
    ).toHaveLength(2);
  });

  it("should be not able to create a product with invalid role.", async () => {
    inMemoryUserGateway.users.push({
      id: "client-1",
      isSeller: false,
    });

    const CreateProduct = await sut.execute({
      userId: "client-1",
      name: "RTX 3060",
      price: 1300,
      stock: 10,
      description: "Placa de vídeo de excelente custo-benefício para Full HD.",
      category: "GPU",
      specs: {
        vram: 12,
        tdp: 170,
        interface: "PCIe 4.0",
      },
      attachmentsIds: ["1", "2"],
    });

    expect(CreateProduct).toBeLeft();
  });
});
