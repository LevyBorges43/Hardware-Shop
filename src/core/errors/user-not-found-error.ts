import type { UseCaseError } from "../use-case-error.ts";

export class UserNotFoundError extends Error implements UseCaseError {
  constructor() {
    super("User not found.");
  }
}
