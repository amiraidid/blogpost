import { AppError } from "./AppError";

export class NotFoundError extends AppError {
    constructor(message: string | 'NOT_FOUND_EXCEPTION') {
        super(message, 'NOT_FOUND_EXCEPTION', 404)
    }
}