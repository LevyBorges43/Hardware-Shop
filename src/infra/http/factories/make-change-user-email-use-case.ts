import { ChangeUserEmailUseCase } from "#src/domain/marketplace/app/use-cases/change-user-email.ts";
import { BcryptAdapter } from "#src/infra/cryptography/hash/bcrypt-adapter.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeChangeUserEmailUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const bcrypt = new BcryptAdapter();
  const changeUserEmailUseCase = new ChangeUserEmailUseCase(
    usersRepository,
    bcrypt,
  );

  return changeUserEmailUseCase;
}
