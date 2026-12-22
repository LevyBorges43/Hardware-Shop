import { LoginUseCase } from "#src/domain/marketplace/app/use-cases/login.ts";
import { BcryptAdapter } from "#src/infra/cryptography/hash/bcrypt-adapter.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeLoginUserUseCase() {
  const userRepository = new PrismaUsersRepository();
  const bcryptAdapter = new BcryptAdapter();
  const loginUseCase = new LoginUseCase(userRepository, bcryptAdapter);

  return loginUseCase;
}
