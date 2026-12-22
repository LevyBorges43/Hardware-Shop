import { UseCaseError } from "../use-case-error";

export class UserAlreadySellerError extends Error implements UseCaseError {
  constructor() {
    super("User is already a seller.");
  }
}
