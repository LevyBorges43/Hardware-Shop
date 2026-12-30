import type { UseCaseError } from "../use-case-error.ts";

export class PendingActionAlreadyResolvedError
  extends Error
  implements UseCaseError
{
  constructor(message = "This pending action has already been resolved.") {
    super(message);
  }
}
