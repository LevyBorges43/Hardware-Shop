import { type Either, left, right } from "#src/core/either.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import { Product } from "../../enterprise/entities/product.ts";
import type { UsersRepository } from "../repo/users-repository.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { ProductCategory } from "../../enterprise/value-objects/product-category.ts";
import { ProductSpecs, type SpecInput } from "../../enterprise/value-objects/product-specs.ts";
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
  specs: SpecInput;
  attachmentsIds: string[];
  category: string;
}

export type CreateProductUseCaseResponse = Either<
  ResourceNotFoundError | UserNotAllowedError,
  { product: Product }
>

export class CreateProductUseCase {
  private usersRepository: UsersRepository;
  private productRepository: ProductRepository;

  constructor(
    usersRepository: UsersRepository,
    productRepository: ProductRepository
  ) {
    this.usersRepository = usersRepository;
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

    const user = await this.usersRepository.findById(userId)

    if (!user) {
      return left(new ResourceNotFoundError())
    }

    if (user.role.value !== 'Seller') {
      return left(new UserNotAllowedError())
    }

    const productCategory = ProductCategory.create(category);

    const productSpecs = ProductSpecs.create(
      specs,
      productCategory.value
    );

    const product = Product.create({
      authorId: user.id,
      name,
      price,
      stock,
      description,
      category: productCategory,
      specs: productSpecs,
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