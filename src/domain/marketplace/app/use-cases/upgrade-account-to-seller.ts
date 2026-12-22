import type { UsersRepository } from "../repo/users-repository.ts";
import { type Either, left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserAlreadySellerError } from "#src/core/errors/user-already-seller-error.ts";

interface UpgradeAccountToSellerUseCaseRequest {
  userId: string;
}

type UpgradeAccountToSellerUseCaseResponse = Either<
  ResourceNotFoundError | UserAlreadySellerError,
  {}
>;

export class UpgradeAccountToSellerUseCase {
  private usersRepository: UsersRepository;

  constructor(usersRepository: UsersRepository) {
    this.usersRepository = usersRepository;
  }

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
