import { describe, expect, it } from "vitest";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { PendingAction } from "#src/domain/ai-assistant/enterprise/entities/pending-action.ts";
import { AesGcmSecretCipher } from "#src/infra/cryptography/aes-gcm-secret-cipher.ts";
import { PrismaPendingActionMapper } from "./prisma-pending-action-mapper.ts";

describe("PrismaPendingActionMapper encryption", () => {
  const cipher = new AesGcmSecretCipher(
    "test-encryption-key-with-at-least-32-characters",
  );

  it("should encrypt pending action summary on toPrisma and decrypt on toDomain", () => {
    const action = PendingAction.create({
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      type: "ADD_TO_CART",
      summary: "PC Gamer custo-benefício com Ryzen 5 5600 + RTX 4060",
      payload: {
        items: [
          {
            productId: "prod-1",
            productName: "RTX 4060",
            quantity: 1,
            unitPrice: 185000,
          },
        ],
        totalValue: 185000,
      },
    });

    const prismaData = PrismaPendingActionMapper.toPrisma(action, cipher);

    expect(prismaData.summary).not.toContain("Ryzen");
    expect(prismaData.summary).not.toContain("RTX");
    expect(prismaData.summary.split(":")).toHaveLength(3);

    const restored = PrismaPendingActionMapper.toDomain(
      {
        ...prismaData,
        payload: prismaData.payload as never,
      },
      cipher,
    );
    expect(restored.summary).toBe(
      "PC Gamer custo-benefício com Ryzen 5 5600 + RTX 4060",
    );
    expect(restored.payload.totalValue).toBe(185000);
  });
});
