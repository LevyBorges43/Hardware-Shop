import type { PendingAction } from "#src/domain/ai-assistant/enterprise/entities/pending-action.ts";

export class PendingActionPresenter {
  static toHTTP(action: PendingAction) {
    return {
      id: action.id.toString(),
      sessionId: action.sessionId.toString(),
      type: action.type,
      status: action.status,
      summary: action.summary,
      payload: action.payload,
      expiresAt: action.expiresAt,
      createdAt: action.createdAt,
      resolvedAt: action.resolvedAt,
    };
  }
}
