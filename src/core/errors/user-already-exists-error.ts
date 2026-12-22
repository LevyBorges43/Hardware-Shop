import type { UseCaseError } from "../use-case-error.ts";

export class UserAlreadyExistsError extends Error implements UseCaseError{
    constructor(){
        super('User Already exists error.')
    }
}