import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";
import type { PendingActionRepository } from "#src/domain/ai-assistant/app/repo/pending-action-repository.ts";
import type { PendingAction } from "#src/domain/ai-assistant/enterprise/entities/pending-action.ts";
import { db } from "../libs/prisma.ts";
import { PrismaPendingActionMapper } from "../mappers/prisma-pending-action-mapper.ts";

export class PrismaPendingActionRepository implements PendingActionRepository {
  private secretCipher: SecretCipher;

  constructor(secretCipher: SecretCipher) {
    this.secretCipher = secretCipher;
  }

  async create(action: PendingAction): Promise<PendingAction> {
    const data = PrismaPendingActionMapper.toPrisma(action, this.secretCipher);
    const created = await db.pendingAction.create({ data });
    return PrismaPendingActionMapper.toDomain(created, this.secretCipher);
  }

  async findById(id: string): Promise<PendingAction | null> {
    const record = await db.pendingAction.findUnique({
      where: { id },
    });

    if (!record) {
      return null;
    }

    return PrismaPendingActionMapper.toDomain(record, this.secretCipher);
  }

  async findPendingBySessionId(sessionId: string): Promise<PendingAction[]> {
    const records = await db.pendingAction.findMany({
      where: {
        sessionId,
        status: "PENDING",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return records.map((record) =>
      PrismaPendingActionMapper.toDomain(record, this.secretCipher),
    );
  }

  async save(action: PendingAction): Promise<void> {
    const data = PrismaPendingActionMapper.toPrisma(action, this.secretCipher);
    await db.pendingAction.update({
      where: { id: data.id },
      data: {
        status: data.status,
        resolvedAt: data.resolvedAt,
      },
    });
  }
}
