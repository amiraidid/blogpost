import { AppError } from "./AppError";

export class ForbiddenError extends AppError {
    constructor(message: string | 'FORBIDDEN_RESOURCE') {
        super(message, 'FORBIDDEN RESOURCE EXCEPTION', 403)
    }
}