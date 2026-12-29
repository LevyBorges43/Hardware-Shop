import { type Either, left , right} from "#src/core/either.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";

interface  DeleteProductUseCaseRequest {
    authorId: string;
    productId: string;
}

type DeleteProductUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError, {}>

export class DeleteProductUseCase {
  private usersRepository: UsersRepository;
  private productsRepository: ProductRepository;

  constructor(
    usersRepository: UsersRepository,
    productsRepository: ProductRepository
  ){
    this.usersRepository = usersRepository;
    this.productsRepository = productsRepository;
  }

  async execute({
    authorId,
    productId
  }: DeleteProductUseCaseRequest): Promise<DeleteProductUseCaseResponse> {
  const user = await this.usersRepository.findById(authorId)

  if(!user){
    return left(new ResourceNotFoundError())
  }

  const product  = await this.productsRepository.findById(productId)

  if(!product){
    return left(new ResourceNotFoundError())
  }

  if(product.authorId.toString() !== user.id.toString()){
    console.log(`este e o productId: ${product.authorId}  e este e o userId: ${user}`)
    return left(new UserNotAllowedError())
  }

  await this.productsRepository.delete(productId)

  return right({})

  }

}