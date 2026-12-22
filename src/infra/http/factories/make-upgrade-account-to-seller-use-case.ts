import { UpgradeAccountToSellerUseCase } from "@/domain/marketplace/app/use-cases/upgrade-account-to-seller";
import { PrismaUsersRepository } from "@/infra/db/repo/prisma-users-repository";

export function makeUpgradeAccountToSellerUseCase() {
  const usersRepository = new PrismaUsersRepository();
  const upgradeAccountToSellerUseCase = new UpgradeAccountToSellerUseCase(
    usersRepository,
  );
  return upgradeAccountToSellerUseCase;
}
