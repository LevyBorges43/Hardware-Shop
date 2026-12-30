import type { UseCaseError } from "../use-case-error.ts";

export class PendingActionExpiredError extends Error implements UseCaseError {
  constructor(message = "This pending action has expired.") {
    super(message);
  }
}
