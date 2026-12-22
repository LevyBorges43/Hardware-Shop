import { Product, type ProductProps } from "#src/domain/marketplace/enterprise/entities/product.ts"
import { UniqueEntityId } from "#src/core/unique-entity-id.ts"

export function makeProduct(
  override: Partial<ProductProps> = {},
  id?: UniqueEntityId
) {
  const product = Product.create(
    {
      authorId: new UniqueEntityId(),
      name: "RTX 3060",
      price: 1300,
      stock: 10,
      description: "Placa de vídeo de excelente custo-benefício para Full HD.",
      category: "GPU",
      specs: {
        vram: 12,
        tdp: 170,
        interface: 'PCIe 4.0',
        memoryType: 'GDDR6',
      },
      createdAt: new Date(),
      ...override,
    },
    id
  )

  return product
}