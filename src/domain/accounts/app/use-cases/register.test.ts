import { InMemoryUsersRepository } from "../../../../../test/repo/in-memory-users-repository.ts";
import { RegisterUserUseCase } from "./register.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { hash } from "bcryptjs";
import { makeUser } from "#test/factories/makeUser.ts";
import { FakeBcrypt } from "#test/repo/fake-bcrypt.ts";
import { Role } from "../../enterprise/value-objects/role.ts";

let inMemoryUsersRepository: InMemoryUsersRepository;
let passwordHash: FakeBcrypt;
let sut: RegisterUserUseCase;

describe("Register Use Case", () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    passwordHash = new FakeBcrypt();
    sut = new RegisterUserUseCase(
      inMemoryUsersRepository,
      passwordHash,
      "admin@hardwareshop.com",
    );
  });

  it("should be able to register as Client by default.", async () => {
    const passwordHash = "1234234234";

    const result = await sut.execute({
      name: "Alberto",
      email: "Alberto1243@gmail.com",
      password: await hash(passwordHash, 7),
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.user.role.isClient()).toBe(true);
      expect(result.value.user.role.value).toBe(Role.Client.value);
    }
  });

  it("should assign Role.Admin when registering with ADMIN_EMAIL (case-insensitive).", async () => {
    const result = await sut.execute({
      name: "Store Admin",
      email: "ADMIN@hardwareshop.com",
      password: "strong-password",
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.user.role.isAdmin()).toBe(true);
      expect(result.value.user.role.value).toBe(Role.Admin.value);
    }
  });

  it("should not be able to register with email exists.", async () => {
    const user = await makeUser();

    await inMemoryUsersRepository.create(user);

    const registerUser = await sut.execute({
      name: "Alberto",
      email: "Alberto1243@gmail.com",
      password: "1234234234",
    });

    expect(registerUser).toBeLeft();
  });
});
