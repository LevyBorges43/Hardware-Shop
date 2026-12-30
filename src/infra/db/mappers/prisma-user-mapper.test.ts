import { describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { User } from "#src/domain/accounts/enterprise/entities/user.ts";
import { Role } from "#src/domain/accounts/enterprise/value-objects/role.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import {
  PrismaUserMapper,
  USER_EMAIL_HASH_CONTEXT,
} from "./prisma-user-mapper.ts";

describe("PrismaUserMapper email encryption", () => {
  const cipher = new AesGcmSecretCipher(
    "test-encryption-key-with-at-least-32-characters",
  );

  it("should encrypt user email with AES-256-GCM and generate deterministic emailHash blind index", () => {
    const user = User.create(
      {
        name: "Levy Borges",
        email: "Levy@HardwareShop.com",
        password: "hashed-password",
        role: Role.Client,
      },
      new UniqueEntityId("user-1"),
    );

    const prismaData1 = PrismaUserMapper.toPrisma(user, cipher);
    const prismaData2 = PrismaUserMapper.toPrisma(user, cipher);

    expect(prismaData1.email).not.toContain("Levy");
    expect(prismaData1.email).not.toContain("HardwareShop");
    expect(prismaData1.email).not.toBe(prismaData2.email); // IV aleatório
    expect(prismaData1.email.split(":")).toHaveLength(3);

    // Blind index determinístico e case-insensitive
    expect(prismaData1.emailHash).toBe(prismaData2.emailHash);
    expect(prismaData1.emailHash).toBe(
      cipher.hash("levy@hardwareshop.com", USER_EMAIL_HASH_CONTEXT),
    );
    expect(prismaData1.emailHash).toHaveLength(64);

    const restored = PrismaUserMapper.toDomain(
      {
        ...prismaData1,
        createdAt: new Date(),
      },
      cipher,
    );

    expect(restored.email).toBe("Levy@HardwareShop.com");
    expect(restored.role.isClient()).toBe(true);
  });
});
