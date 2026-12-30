import type { UseCaseError } from "../use-case-error.ts";

export class AiProviderError extends Error implements UseCaseError {
  constructor(message = "Failed to communicate with the AI provider.") {
    super(message);
  }
}
