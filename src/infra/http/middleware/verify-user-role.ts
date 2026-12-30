import type { FastifyReply, FastifyRequest } from "fastify";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { Role } from "#src/domain/accounts/enterprise/value-objects/role.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";

export function verifyUserRole(
  roleToVerify: Role,
  usersRepository?: UsersRepository,
) {
  let defaultRepository: UsersRepository | null = null;

  return async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = request.userId ?? request.user?.sub;

    if (!userId) {
      return reply.status(401).send({ message: "Unauthorized." });
    }

    try {
      const repository =
      usersRepository ?? (defaultRepository ??= new PrismaUsersRepository());

      const user = await repository.findById(userId);

      if (!user) {
        return reply.status(401).send({ message: "Unauthorized." });
      }

      if (user.role.value !== roleToVerify.value) {
        return reply.status(403).send({ message: "User not allowed." });
      }
    } catch {
      return reply.status(500).send({ message: "Internal server error" });
    }
  };
}

export const verifySellerRole = verifyUserRole(Role.Seller);
export const verifyAdminRole = verifyUserRole(Role.Admin);
