import type { Either } from "#src/core/either.ts";
import { UserAlreadyExistsError } from "#src/core/errors/user-already-exists-error.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { left } from "#src/core/either.ts";
import { right } from "#src/core/either.ts";
import { User } from "../../enterprise/entities/user.ts";
import { SameOldCredentialsError } from "#src/core/errors/same-old-credentials-error.ts";
import { InvalidCredentialError } from "#src/core/errors/invalid-credential-error.ts";
import type { Bcrypt } from "../cryptography/bcrypt.ts";

export interface ChangeUserEmailUseCaseRequest {
  userId: string;
  password: string;
  newEmail: string;
}

export type ChangeUserEmailUseCaseResponse = Either<
  | UserAlreadyExistsError
  | ResourceNotFoundError
  | SameOldCredentialsError
  | InvalidCredentialError,
  {
    user: User;
  }
>;

export class ChangeUserEmailUseCase {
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
    password,
    newEmail,
  }: ChangeUserEmailUseCaseRequest): Promise<ChangeUserEmailUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError());
    }

    const isCorrectPassword = await this.bcrypt.compare(password, user.password);

    if (!isCorrectPassword) {
      return left(new InvalidCredentialError());
    }

    const isSameOldEmail = newEmail === user.email;

    if (isSameOldEmail) {
      return left(new SameOldCredentialsError());
    }

    const userWithSameEmail = await this.usersRepository.findByEmail(newEmail);

    if (userWithSameEmail) {
      return left(new UserAlreadyExistsError());
    }

    user.updateEmail(newEmail);

    await this.usersRepository.save(user);

    return right({
      user,
    });
  }
}
