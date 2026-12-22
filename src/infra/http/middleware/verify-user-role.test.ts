import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FastifyReply, FastifyRequest } from "fastify";
import { verifyUserRole } from "./verify-user-role.ts";
import { Role } from "#src/domain/marketplace/enterprise/value-objects/role.ts";
import { InMemoryUsersRepository } from "#test/repo/in-memory-users-repository.ts";
import { makeUser } from "#test/factories/makeUser.ts";

let inMemoryUsersRepository: InMemoryUsersRepository;

function makeReplyMock() {
  const send = vi.fn().mockReturnThis();
  const status = vi.fn().mockReturnValue({ send });

  return {
    reply: { status, send } as unknown as FastifyReply,
    status,
    send,
  };
}

describe("verifyUserRole middleware", () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
  });

  it("should allow access when user has the required Seller role", async () => {
    const seller = await makeUser({ role: Role.Seller });
    await inMemoryUsersRepository.create(seller);

    const middleware = verifyUserRole(Role.Seller, inMemoryUsersRepository);
    const request = { userId: seller.id.toString() } as FastifyRequest;
    const { reply, status, send } = makeReplyMock();

    await middleware(request, reply);

    expect(status).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("should allow access when userId comes from request.user.sub", async () => {
    const seller = await makeUser({ role: Role.Seller });
    await inMemoryUsersRepository.create(seller);

    const middleware = verifyUserRole(Role.Seller, inMemoryUsersRepository);
    const request = { user: { sub: seller.id.toString() } } as FastifyRequest;
    const { reply, status, send } = makeReplyMock();

    await middleware(request, reply);

    expect(status).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("should return 403 when user has Client role instead of Seller", async () => {
    const client = await makeUser({ role: Role.Client });
    await inMemoryUsersRepository.create(client);

    const middleware = verifyUserRole(Role.Seller, inMemoryUsersRepository);
    const request = { userId: client.id.toString() } as FastifyRequest;
    const { reply, status, send } = makeReplyMock();

    await middleware(request, reply);

    expect(status).toHaveBeenCalledWith(403);
    expect(send).toHaveBeenCalledWith({ message: "User not allowed." });
  });

  it("should return 401 when request has no userId or jwt sub", async () => {
    const middleware = verifyUserRole(Role.Seller, inMemoryUsersRepository);
    const request = {} as FastifyRequest;
    const { reply, status, send } = makeReplyMock();

    await middleware(request, reply);

    expect(status).toHaveBeenCalledWith(401);
    expect(send).toHaveBeenCalledWith({ message: "Unauthorized." });
  });

  it("should return 401 when user is not found in repository", async () => {
    const middleware = verifyUserRole(Role.Seller, inMemoryUsersRepository);
    const request = { userId: "non-existent-id" } as FastifyRequest;
    const { reply, status, send } = makeReplyMock();

    await middleware(request, reply);

    expect(status).toHaveBeenCalledWith(401);
    expect(send).toHaveBeenCalledWith({ message: "Unauthorized." });
  });

  it("should return 500 when repository throws an unexpected error", async () => {
    vi.spyOn(inMemoryUsersRepository, "findById").mockRejectedValueOnce(
      new Error("DB connection failed"),
    );

    const middleware = verifyUserRole(Role.Seller, inMemoryUsersRepository);
    const request = { userId: "some-user-id" } as FastifyRequest;
    const { reply, status, send } = makeReplyMock();

    await middleware(request, reply);

    expect(status).toHaveBeenCalledWith(500);
    expect(send).toHaveBeenCalledWith({ message: "Internal server error" });
  });
});
