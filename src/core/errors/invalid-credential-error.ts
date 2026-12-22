import type { UseCaseError } from "../use-case-error.ts";

export class InvalidCredentialError extends Error implements UseCaseError {
    constructor(){
        super('Invalid Credential Error.')
    }
}