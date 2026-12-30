import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { User } from "#src/domain/accounts/enterprise/entities/user.ts";
import {
  AesGcmSecretCipher,
  type FieldCipher,
} from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import {
  PrismaUserMapper,
  USER_EMAIL_HASH_CONTEXT,
} from "#src/infra/db/mappers/prisma-user-mapper.ts";
import { db } from "../libs/prisma.ts";

export class PrismaUsersRepository implements UsersRepository {
  private cipher: FieldCipher | null;

  constructor(cipher?: FieldCipher) {
    this.cipher = cipher ?? null;
  }

  private getCipher(): FieldCipher {
    if (!this.cipher) {
      this.cipher = new AesGcmSecretCipher(process.env.AI_ENCRYPTION_KEY ?? "");
    }
    return this.cipher;
  }

  async create(user: User): Promise<User> {
    const cipher = this.getCipher();
    const createUser = await db.user.create({
      data: PrismaUserMapper.toPrisma(user, cipher),
    });

    return PrismaUserMapper.toDomain(createUser, cipher);
  }

  async findByEmail(email: string): Promise<User | null> {
    const cipher = this.getCipher();
    const emailHash = cipher.hash(email, USER_EMAIL_HASH_CONTEXT);

    const userEmail = await db.user.findUnique({
      where: {
        emailHash,
      },
    });

    if (!userEmail) return null;

    return PrismaUserMapper.toDomain(userEmail, cipher);
  }

  async findById(id: string): Promise<User | null> {
    const cipher = this.getCipher();
    const userId = await db.user.findUnique({
      where: {
        id: id,
      },
    });

    if (!userId) return null;

    return PrismaUserMapper.toDomain(userId, cipher);
  }

  async save(user: User): Promise<User> {
    const cipher = this.getCipher();
    const data = PrismaUserMapper.toPrisma(user, cipher);

    const updatedUser = await db.user.update({
      where: {
        id: user.id.toString(),
      },
      data,
    });

    return PrismaUserMapper.toDomain(updatedUser, cipher);
  }
}
