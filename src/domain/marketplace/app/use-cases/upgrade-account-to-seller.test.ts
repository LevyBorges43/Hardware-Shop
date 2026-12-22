import { InMemoryUsersRepository } from "../../../../../test/repo/in-memory-users-repository";
import { beforeEach, describe, expect, it } from "vitest";
import { UpgradeAccountToSellerUseCase } from "./upgrade-account-to-seller";
import { makeUser } from "test/factories/makeUser";
import { Role } from "../../enterprise/value-objects/role";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { UserAlreadySellerError } from "@/core/errors/user-already-seller-error";

let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: UpgradeAccountToSellerUseCase;

describe("Upgrade Account To Seller Use Case", () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new UpgradeAccountToSellerUseCase(inMemoryUsersRepository);
  });

  it("should be able to upgrade a client account to seller.", async () => {
    const user = await makeUser();

    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      userId: user.id.toString(),
    });

    expect(result).toBeRight();
    expect(inMemoryUsersRepository.user[0].role.value).toBe("Seller");
  });

  it("should not be able to upgrade account with invalid user id.", async () => {
    const user = await makeUser();

    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      userId: "invalid-id",
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it("should not be able to upgrade or downgrade an account that is already a seller.", async () => {
    const user = await makeUser({
      role: Role.Seller,
    });

    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      userId: user.id.toString(),
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(UserAlreadySellerError);
    expect(inMemoryUsersRepository.user[0].role.value).toBe("Seller");
  });

  it("should enforce unidirectional upgrade in User entity.", async () => {
    const seller = await makeUser({
      role: Role.Seller,
    });

    expect(() => seller.upgradeToSeller()).toThrow(
      "Role upgrade is only allowed from Client to Seller.",
    );
    expect(seller.role.isSeller()).toBe(true);
  });
});
