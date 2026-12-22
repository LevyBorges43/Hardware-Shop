import { UsersRepository } from "../repo/users-repository";
import { Either, left, right } from "@/core/either";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { UserAlreadySellerError } from "@/core/errors/user-already-seller-error";

interface UpgradeAccountToSellerUseCaseRequest {
  userId: string;
}

type UpgradeAccountToSellerUseCaseResponse = Either<
  ResourceNotFoundError | UserAlreadySellerError,
  {}
>;

export class UpgradeAccountToSellerUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    userId,
  }: UpgradeAccountToSellerUseCaseRequest): Promise<UpgradeAccountToSellerUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError());
    }

    if (user.role.isSeller()) {
      return left(new UserAlreadySellerError());
    }

    user.upgradeToSeller();

    await this.usersRepository.save(user);

    return right({});
  }
}
