import type { UseCaseError } from "../use-case-error.ts";

export class AiNotConfiguredError extends Error implements UseCaseError {
  constructor(
    message = "AI assistant is not configured or currently disabled.",
  ) {
    super(message);
  }
}
