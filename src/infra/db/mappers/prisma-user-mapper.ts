import { User } from "#src/domain/marketplace/enterprise/entities/user.ts";
import { Role } from "#src/domain/marketplace/enterprise/value-objects/role.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";

type PrismaUserRole = "Client" | "Seller";

export class PrismaUserMapper {
  static toPrisma(user: User) {
    return {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      password: user.password,
      role: user.role.value as PrismaUserRole,
    };
  }

  static toDomain(raw: {
    id: string;
    name: string;
    email: string;
    password: string;
    role: PrismaUserRole;
    createdAt: Date;
  }): User {
    return new User(
      {
        name: raw.name,
        email: raw.email,
        password: raw.password,
        role: Role.fromString(raw.role),
        createdAt: raw.createdAt,
      },
      new UniqueEntityId(raw.id),
    );
  }
}
