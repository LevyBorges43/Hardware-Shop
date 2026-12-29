import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { type Either, left, right } from "#src/core/either.ts";
import { InvalidCredentialError } from "#src/core/errors/invalid-credential-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { SameOldCredentialsError } from "#src/core/errors/same-old-credentials-error.ts";
import type { Bcrypt } from "../cryptography/bcrypt.ts";

interface ChangeUserPasswordUseCaseRequest {
  userId: string;
  oldPassword: string;
  newPassword: string;
}

type ChangeUserPasswordUseCaseResponse = Either<
  ResourceNotFoundError | InvalidCredentialError | SameOldCredentialsError,
  {}
>;

export class ChangeUserPasswordUseCase {
  private usersRepository: UsersRepository;
  private bcrypt: Bcrypt;

  constructor(
    usersRepository: UsersRepository,
    bcrypt: Bcrypt,
  ) {
    this.usersRepository = usersRepository;
    this.bcrypt = bcrypt;
  }

  async execute({
    userId,
    oldPassword,
    newPassword,
  }: ChangeUserPasswordUseCaseRequest): Promise<ChangeUserPasswordUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError());
    }

    const isCorrectPassword = await this.bcrypt.compare(
      oldPassword,
      user.password,
    );

    if (!isCorrectPassword) {
      return left(new InvalidCredentialError());
    }

    const isSameOldPassword = oldPassword === newPassword;

    if (isSameOldPassword) {
      return left(new SameOldCredentialsError());
    }

    const newPasswordHash = await this.bcrypt.hash(newPassword, 7);

    user.updatePassword(newPasswordHash);

    await this.usersRepository.save(user);

    return right({});
  }
}
