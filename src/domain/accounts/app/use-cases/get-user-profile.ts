import { type Either, right } from "#src/core/either.ts";
import { User } from "../../enterprise/entities/user.ts";
import type { UsersRepository } from "../repo/users-repository.ts";
import { left } from "#src/core/either.ts";
import { UserNotFoundError } from "#src/core/errors/user-not-found-error.ts";

interface GetUserProfileUseCaseRequest {
  id: string;
}

type GetUserProfileUseCaseResponse = Either<
  UserNotFoundError,
  {
    user: User;
  }
>;

export class GetUserProfileUseCase {
  private usersRepository: UsersRepository;

  constructor(usersRepository: UsersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute({
    id,
  }: GetUserProfileUseCaseRequest): Promise<GetUserProfileUseCaseResponse> {
    const user = await this.usersRepository.findById(id);

    if (!user) {
      return left(new UserNotFoundError());
    }

    return right({ user });
  }
}
