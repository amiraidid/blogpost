import { AppError } from "./AppError";

export class UnauthorisedError extends AppError {
    constructor(message: string | 'UNAUTHORISED') {
        super(message, 'UNAUTHORISED EXCEPTION', 401)
    }
}