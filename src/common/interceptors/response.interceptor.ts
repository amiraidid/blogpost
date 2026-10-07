import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { map, Observable } from "rxjs";
import { SKIP_INTERCEPTOR } from "../decorators/skip-interceptor-decorator";

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
    constructor(private readonly reflactor: Reflector) { }
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {

        const skip = this.reflactor.getAllAndOverride<boolean>(
            SKIP_INTERCEPTOR,
            [
                context.getClass(),
                context.getHandler(),
            ]
        );

        if (skip) {
            return next.handle();
        }

        return next.handle().pipe(
            map((data) => ({
                success: true,
                message: data.message || 'Request successful',
                data,
                timestamp: new Date().toISOString()
            }))
        )
    }
}