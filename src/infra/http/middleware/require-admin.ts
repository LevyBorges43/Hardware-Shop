import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { Role } from "#src/domain/accounts/enterprise/value-objects/role.ts";
import { verifyAdminRole, verifyUserRole } from "./verify-user-role.ts";

export function createRequireAdmin(usersRepository?: UsersRepository) {
  return verifyUserRole(Role.Admin, usersRepository);
}

export const requireAdmin = verifyAdminRole;
