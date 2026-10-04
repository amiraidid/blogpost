import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Request, Response } from "express";
import { AppError } from "../errors/AppError";

@Catch()
export class ErrorExceptionFilter implements ExceptionFilter {
    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();

        const request = ctx.getRequest<Request>();
        const response = ctx.getResponse<Response>();

        if (exception instanceof AppError) {
            return response.status(exception.status).json({
                message: exception.message,
                code: exception.code,
                method: request.method,
                url: request.url,
            });
        }

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            return response.status(status).json({
                success: false,
                ...(exception.getResponse() as object)
            });
        }

        return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: "Internal server error",
            code: "INTERNAL_ERROR",
        });

    }
}