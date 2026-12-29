import { type Either, left, right } from "../../../../core/either.ts";
import { User } from "../../enterprise/entities/user.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { UserAlreadyExistsError } from "../../../../core/errors/user-already-exists-error.ts";
import type { Bcrypt } from "../cryptography/bcrypt.ts";

interface RegisterUseCaseRequest {
  name: string;
  email: string;
  password: string;
}

type RegisterUseCaseResponse = Either<
  UserAlreadyExistsError,
  {
    user: User;
  }
>;

export class RegisterUserUseCase {
  private usersRepository: UsersRepository;
  private passwordHash: Bcrypt;

  constructor(
    usersRepository: UsersRepository,
    passwordHash: Bcrypt,
  ) {
    this.usersRepository = usersRepository;
    this.passwordHash = passwordHash;
  }

  async execute({
    name,
    email,
    password,
  }: RegisterUseCaseRequest): Promise<RegisterUseCaseResponse> {
    const passwordHash = await this.passwordHash.hash(password, 7);

    const useWithSameEmail = await this.usersRepository.findByEmail(email);

    if (useWithSameEmail) {
      return left(new UserAlreadyExistsError());
    }

    const user = User.create({
      name,
      email,
      password: passwordHash,
    });

    await this.usersRepository.create(user);

    return right({
      user,
    });
  }
}
