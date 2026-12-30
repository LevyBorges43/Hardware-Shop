import type { UseCaseError } from "../use-case-error.ts";

export class RequiredUpdateFieldError extends Error implements UseCaseError {
  constructor(
    message = "When you change the category field, you must also update the specifications field.",
  ) {
    super(message);
  }
}