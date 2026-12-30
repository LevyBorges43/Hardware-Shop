import type { PendingActionProposalAccumulator } from "../../enterprise/services/pending-action-proposal-accumulator.ts";

export interface AssistantToolExecutionContext {
  userId: string;
  proposalAccumulator: PendingActionProposalAccumulator;
}

export interface AssistantTool {
  readonly name: string;
  execute(
    args: Record<string, unknown>,
    context: AssistantToolExecutionContext,
  ): Promise<Record<string, unknown>>;
}
