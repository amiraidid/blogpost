import { SetMetadata } from "@nestjs/common";

export const SKIP_INTERCEPTOR = "skip_interceptor";
export const skipInterceptor = () => SetMetadata(SKIP_INTERCEPTOR, true)