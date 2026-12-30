import type { PendingActionRepository } from "#src/domain/ai-assistant/app/repo/pending-action-repository.ts";
import type { PendingAction } from "#src/domain/ai-assistant/enterprise/entities/pending-action.ts";

export class InMemoryPendingActionRepository
  implements PendingActionRepository
{
  public items: PendingAction[] = [];

  async create(action: PendingAction): Promise<PendingAction> {
    this.items.push(action);
    return action;
  }

  async findById(id: string): Promise<PendingAction | null> {
    return this.items.find((item) => item.id.toString() === id) ?? null;
  }

  async findPendingBySessionId(sessionId: string): Promise<PendingAction[]> {
    return this.items
      .filter(
        (item) =>
          item.sessionId.toString() === sessionId && item.status === "PENDING",
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async save(action: PendingAction): Promise<void> {
    const index = this.items.findIndex(
      (item) => item.id.toString() === action.id.toString(),
    );
    if (index >= 0) {
      this.items[index] = action;
    } else {
      this.items.push(action);
    }
  }
}
