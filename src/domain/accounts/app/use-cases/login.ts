import { type Either, left, right } from "#src/core/either.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { InvalidCredentialError } from "#src/core/errors/invalid-credential-error.ts";

import { User } from "../../enterprise/entities/user.ts";
import type { Bcrypt } from "../cryptography/bcrypt.ts";

interface LoginUseCaseRequest {
  email: string;
  password: string;
}

type LoginUseCaseResponse = Either<
  InvalidCredentialError,
  {
    user: User;
  }
>;

export class LoginUseCase {
  private usersRepository: UsersRepository;
  private hasheComparer: Bcrypt;

  constructor(
    usersRepository: UsersRepository,
    hasheComparer: Bcrypt,
  ) {
    this.usersRepository = usersRepository;
    this.hasheComparer = hasheComparer;
  }

  async execute({
    email,
    password,
  }: LoginUseCaseRequest): Promise<LoginUseCaseResponse> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      return left(new InvalidCredentialError());
    }

    const isCorrectPassword = await this.hasheComparer.compare(
      password,
      user.password,
    );

    if (!isCorrectPassword) {
      return left(new InvalidCredentialError());
    }

    return right({
      user,
    });
  }
}
