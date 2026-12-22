import { RegisterUserUseCase } from "#src/domain/marketplace/app/use-cases/register.ts";
import { BcryptAdapter } from "#src/infra/cryptography/hash/bcrypt-adapter.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeRegisterUserUseCase() {
  const userRepository = new PrismaUsersRepository();
  const bcryptAdapter = new BcryptAdapter();
  const registerUseCase = new RegisterUserUseCase(
    userRepository,
    bcryptAdapter,
  );

  return registerUseCase;
}
