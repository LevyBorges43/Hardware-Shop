import type { UseCaseError } from "../use-case-error.ts";

export class ForbiddenError extends Error implements UseCaseError {
  constructor(message = "You do not have permission to perform this action.") {
    super(message);
  }
}
