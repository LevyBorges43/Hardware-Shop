import { type Either, left, right } from "#src/core/either.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import {
  Product,
  type ProductCategory,
  type ProductSpecs,
} from "../../enterprise/entities/product.ts";
import type { UserGateway } from "../gateways/user-gateway.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { ProductAttachment } from "../../enterprise/entities/product-attachment.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { ProductAttachmentList } from "../../enterprise/entities/product-attachment-list.ts";

interface CreateProductUseCaseRequest {
  userId: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  specs: ProductSpecs;
  attachmentsIds: string[];
  category: ProductCategory;
}

export type CreateProductUseCaseResponse = Either<
  ResourceNotFoundError | UserNotAllowedError,
  { product: Product }
>

export class CreateProductUseCase {
  private userGateway: UserGateway;
  private productRepository: ProductRepository;

  constructor(
    userGateway: UserGateway,
    productRepository: ProductRepository
  ) {
    this.userGateway = userGateway;
    this.productRepository = productRepository;
  }

  async execute({
    userId,
    name,
    price,
    stock,
    specs,
    description,
    category,
    attachmentsIds
  }: CreateProductUseCaseRequest): Promise<CreateProductUseCaseResponse> {

    const user = await this.userGateway.findById(userId)

    if (!user) {
      return left(new ResourceNotFoundError())
    }

    if (!user.isSeller) {
      return left(new UserNotAllowedError())
    }

    const product = Product.create({
      authorId: new UniqueEntityId(user.id),
      name,
      price,
      stock,
      description,
      category,
      specs,
    });

    const productAttachments = attachmentsIds.map(id => {
      return ProductAttachment.create({
        attachmentId: new UniqueEntityId(id),
        productId: product.id
      })
    })

    product.attachments = new ProductAttachmentList(productAttachments)
    await this.productRepository.create(product)

    return right({
      product
    })
  }
}
