import { type Either, left , right} from "#src/core/either.ts";
import type { ProductRepository } from "../repo/product-repository.ts";
import type { UserGateway } from "../gateways/user-gateway.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";

interface  DeleteProductUseCaseRequest {
    authorId: string;
    productId: string;
}

type DeleteProductUseCaseResponse = Either<ResourceNotFoundError | UserNotAllowedError, {}>

export class DeleteProductUseCase {
  private userGateway: UserGateway;
  private productsRepository: ProductRepository;

  constructor(
    userGateway: UserGateway,
    productsRepository: ProductRepository
  ){
    this.userGateway = userGateway;
    this.productsRepository = productsRepository;
  }

  async execute({
    authorId,
    productId
  }: DeleteProductUseCaseRequest): Promise<DeleteProductUseCaseResponse> {
  const user = await this.userGateway.findById(authorId)

  if(!user){
    return left(new ResourceNotFoundError())
  }

  const product  = await this.productsRepository.findById(productId)

  if(!product){
    return left(new ResourceNotFoundError())
  }

  if(product.authorId.toString() !== user.id){
    return left(new UserNotAllowedError())
  }

  await this.productsRepository.delete(productId)

  return right({})

  }

}