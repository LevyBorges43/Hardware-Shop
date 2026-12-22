import type { UseCaseError } from "../use-case-error.ts";

export class ResourceDoesNotBelongError extends Error implements UseCaseError {
    constructor() {
        super('Resource does not belong error.')
    }
}
