import type { UseCaseError } from "../use-case-error.ts";

export class UserAlreadySellerError extends Error implements UseCaseError {
  constructor() {
    super("User is already a seller.");
  }
}
