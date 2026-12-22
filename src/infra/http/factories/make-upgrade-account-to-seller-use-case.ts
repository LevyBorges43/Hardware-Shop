import { UpgradeAccountToSellerUseCase } from "#src/domain/marketplace/app/use-cases/upgrade-account-to-seller.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function makeUpgradeAccountToSellerUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const upgradeAccountToSellerUseCase = new UpgradeAccountToSellerUseCase(
    usersRepository,
  );
  return upgradeAccountToSellerUseCase;
}
