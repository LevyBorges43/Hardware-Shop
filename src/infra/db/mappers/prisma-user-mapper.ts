import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { User } from "#src/domain/accounts/enterprise/entities/user.ts";
import { Role } from "#src/domain/accounts/enterprise/value-objects/role.ts";
import type { FieldCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";

type PrismaUserRole = "Client" | "Seller" | "Admin";

export const USER_EMAIL_HASH_CONTEXT = "user-email";

export class PrismaUserMapper {
  static toPrisma(user: User, cipher: FieldCipher) {
    return {
      id: user.id.toString(),
      name: user.name,
      email: cipher.encrypt(user.email),
      emailHash: cipher.hash(user.email, USER_EMAIL_HASH_CONTEXT),
      password: user.password,
      role: user.role.value as PrismaUserRole,
    };
  }

  static toDomain(
    raw: {
      id: string;
      name: string;
      email: string;
      password: string;
      role: PrismaUserRole;
      createdAt: Date;
    },
    cipher: FieldCipher,
  ): User {
    return new User(
      {
        name: raw.name,
        email: cipher.decrypt(raw.email),
        password: raw.password,
        role: Role.fromString(raw.role),
        createdAt: raw.createdAt,
      },
      new UniqueEntityId(raw.id),
    );
  }
}
