import { type Either, left, right } from "#src/core/either.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { RequiredUpdateFieldError } from "#src/core/errors/required-update-field-error.ts";
import {
  Product,
  type ProductCategory,
  type ProductSpecs,
} from "../../enterprise/entities/product.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import type { ProductAttachmentRepository } from "../repo/product-attachment-repository.ts";

interface EditProductUseCaseRequest {
  authorId: string;
  productId: string;
  name?: string;
  price?: number;
  stock?: number;
  description?: string;
  specs?: ProductSpecs;
  category?: ProductCategory;
  attachmentsIds?: string[];
}

type EditProductUseCaseResponse = Either<
  UserNotAllowedError | ResourceNotFoundError | RequiredUpdateFieldError,
  { product: Product }
>;

export class EditProductUseCase {
  private usersRepository: UsersRepository;
  private productAttachmentRepository: ProductAttachmentRepository;
  private productsRepository: ProductRepository;

  constructor(
    usersRepository: UsersRepository,
    productAttachmentRepository: ProductAttachmentRepository,
    productsRepository: ProductRepository,
  ) {
    this.usersRepository = usersRepository;
    this.productAttachmentRepository = productAttachmentRepository;
    this.productsRepository = productsRepository;
  }

  async execute({
    productId,
    authorId,
    name,
    price,
    stock,
    description,
    specs,
    category,
    attachmentsIds
  }: EditProductUseCaseRequest): Promise<EditProductUseCaseResponse> {
    const user = await this.usersRepository.findById(authorId);

    if (!user) {
      return left(new ResourceNotFoundError());
    }

    const product = await this.productsRepository.findById(productId);

    if (!product) {
      return left(new ResourceNotFoundError());
    }

    if (product.authorId.toString() !== user.id.toString()) {
      return left(new UserNotAllowedError());
    }

    if (category && category !== product.category && !specs) {
      return left(new RequiredUpdateFieldError());
    }

    if (category) product.category = category;
    if (specs) product.specs = specs;

    if (attachmentsIds) {
      const currentProductAttachments = await this.productAttachmentRepository.findManyByProductId(productId)
      product.updateAttachments(currentProductAttachments, attachmentsIds, product.id)
    }

    if (name) product.name = name;
    if (price) product.price = price;
    if (stock) product.stock = stock;
    if (description) product.description = description;

    await this.productsRepository.save(product);

    return right({ product });
  }
}
