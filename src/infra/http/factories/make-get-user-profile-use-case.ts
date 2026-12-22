import { GetUserProfileUseCase } from "#src/domain/marketplace/app/use-cases/get-user-profile.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeGetUserProfileUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const getUserProfile = new GetUserProfileUseCase(usersRepository);

  return getUserProfile;
}
