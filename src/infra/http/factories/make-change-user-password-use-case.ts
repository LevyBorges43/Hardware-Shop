import { ChangeUserPasswordUseCase } from "#src/domain/marketplace/app/use-cases/change-user-password.ts";
import { BcryptAdapter } from "#src/infra/cryptography/hash/bcrypt-adapter.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeChangeUserPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const bcrypt = new BcryptAdapter();
  const changeUserPasswordUseCase = new ChangeUserPasswordUseCase(
    usersRepository,
    bcrypt,
  );

  return changeUserPasswordUseCase;
}
