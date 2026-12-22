import type { UseCaseError } from "../use-case-error.ts";

export class UserNotAllowedError extends Error implements UseCaseError {
    constructor() {
        super('User not allowed.')
    }
}