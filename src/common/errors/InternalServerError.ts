import { AppError } from "./AppError";

export class InternalServerError extends AppError {
    constructor (message: string | 'INTERNAL_SERVER_ERROR') {
        super(message, 'INTERNAL SERVER EXCEPTION', 500)
    }
}