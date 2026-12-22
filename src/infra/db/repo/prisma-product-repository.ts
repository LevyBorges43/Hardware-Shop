import type { ProductRepository } from "#src/domain/marketplace/app/repo/product-repository.ts";
import { Product } from "#src/domain/marketplace/enterprise/entities/product.ts";
import { db } from "../libs/prisma.ts";
import { PrismaProductMapper } from "../mappers/prisma-product-mapper.ts";
import type { PaginationParams } from "#src/core/repo/pagination-params.ts";

export class PrismaProductRepository implements ProductRepository {
    async save(product: Product): Promise<void> {
      const data = PrismaProductMapper.toPrisma(product)

      await db.product.update({
        where: {
          id: product.id.toString(),
        },
        data: {
          ...data,
          attachments: {
            create: product.attachments.getNewItems().map((attachment) => ({
              attachmentId: attachment.attachmentId.toString(),
            })),
            deleteMany: product.attachments.getRemovedItems().map((attachment) => ({
              attachmentId: attachment.attachmentId.toString(),
            })),
          },
        },
      })
    }

    // Correção 4: decremento condicional atômico no banco (evita race condition e estoque negativo)
    async decrementStock(productId: string, quantity: number): Promise<boolean> {
      const result = await db.product.updateMany({
        where: {
          id: productId,
          stock: {
            gte: quantity,
          },
        },
        data: {
          stock: {
            decrement: quantity,
          },
        },
      })

      return result.count > 0
    }

    // Correção 4: incremento atômico no banco para rollback seguro de estoque sem sobrescrever compras concorrentes
    async incrementStock(productId: string, quantity: number): Promise<void> {
      await db.product.update({
        where: {
          id: productId,
        },
        data: {
          stock: {
            increment: quantity,
          },
        },
      })
    }

    async create(product: Product): Promise<Product> {
        const createProduct = await db.product.create({
           data: {
    ...PrismaProductMapper.toPrisma(product),
    attachments: {
      create: product.attachments.currentItems.map((item) => ({
        attachmentId: item.attachmentId.toString(),
      })),
    },
  },
  include: {
    attachments: true,
  },
  })

        return PrismaProductMapper.toDomain(createProduct)
    }

    async findById(id: string): Promise<Product | null> {
      const productId = await db.product.findUnique({
        where:{
          id: id
        },
        include:{
          attachments: true
        }
      })

      if (!productId) return null

      return PrismaProductMapper.toDomain(productId)
    }


    async delete(product: string): Promise<void> {
      await db.product.delete({
        where: {
          id: product,
        },
      })
    }

    async findManyProducts(params: PaginationParams): Promise<Product[]> {
      const products = await db.product.findMany({
        orderBy: {
          createdAt: "desc",
        },
        skip: (params.page - 1) * 20,
        take: 20,
        include: {
          attachments: true,
        },
      })

      return products.map(PrismaProductMapper.toDomain)
    }

    async searchProduct(query: string): Promise<Product[] | null> {
      const products = await db.product.findMany({
        where: {
          name: {
            contains: query,
            mode: "insensitive",
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          attachments: true,
        },
      })

      if (products.length === 0) return null

      return products.map(PrismaProductMapper.toDomain)
    }

    async findManyProductsBySellerId(sellerId: string, params: PaginationParams): Promise<Product[] | null> {
      const products = await db.product.findMany({
        where: {
          authorId: sellerId,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (params.page - 1) * 20,
        take: 20,
        include: {
          attachments: true,
        },
      })

      if (products.length === 0) return null

      return products.map(PrismaProductMapper.toDomain)
    }
}
