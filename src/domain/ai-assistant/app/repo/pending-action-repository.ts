import type { PendingAction } from "../../enterprise/entities/pending-action.ts";

export interface PendingActionRepository {
  create(action: PendingAction): Promise<PendingAction>;
  findById(id: string): Promise<PendingAction | null>;
  findPendingBySessionId(sessionId: string): Promise<PendingAction[]>;
  save(action: PendingAction): Promise<void>;
}
