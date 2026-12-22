import { InMemoryUsersRepository } from "../../../../../test/repo/in-memory-users-repository.ts";
import { RegisterUserUseCase } from "./register.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { hash } from "bcryptjs";
import { makeUser } from "#test/factories/makeUser.ts";
import { FakeBcrypt } from "#test/repo/fake-bcrypt.ts";

let inMemoryUsersRepository: InMemoryUsersRepository;
let passwordHash: FakeBcrypt;
let sut: RegisterUserUseCase;

describe("Register Use Case", () => {
  beforeEach(() => {
    ((inMemoryUsersRepository = new InMemoryUsersRepository()),
      (passwordHash = new FakeBcrypt()),
      (sut = new RegisterUserUseCase(inMemoryUsersRepository, passwordHash)));
  });

  it("should be able to register.", async () => {
    const passwordHash = "1234234234";

    const user = await sut.execute({
      name: "Alberto",
      email: "Alberto1243@gmail.com",
      password: await hash(passwordHash, 7),
    });

    if (user.isLeft()) {
      console.log(user.value);
    }

    expect(user).toBeRight();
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
