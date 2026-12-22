import type { UsersRepository } from "#src/domain/marketplace/app/repo/users-repository.ts";
import { db } from "../libs/prisma.ts";
import { PrismaUserMapper } from "#src/infra/db/mappers/prisma-user-mapper.ts";
import { User } from "#src/domain/marketplace/enterprise/entities/user.ts";

export class PrismaUsersRepository implements UsersRepository {
  async create(user: User): Promise<User> {
    const createUser = await db.user.create({
      data: PrismaUserMapper.toPrisma(user),
    });

    return PrismaUserMapper.toDomain(createUser);
  }

  async findByEmail(email: string): Promise<User | null> {
    const userEmail = await db.user.findUnique({
      where: {
        email: email,
      },
    });

    if (!userEmail) return null;

    return PrismaUserMapper.toDomain(userEmail);
  }

  async findById(id: string): Promise<User | null> {
    const userId = await db.user.findUnique({
      where: {
        id: id,
      },
    });

    if (!userId) return null;

    return PrismaUserMapper.toDomain(userId);
  }

  async save(user: User): Promise<User> {
    const data = PrismaUserMapper.toPrisma(user);

    const updatedUser = await db.user.update({
      where: {
        id: user.id.toString(),
      },
      data,
    });

    return PrismaUserMapper.toDomain(updatedUser);
  }
}
