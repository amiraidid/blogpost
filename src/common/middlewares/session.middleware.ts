import { ConfigService } from "@nestjs/config";
import RedisStore from "connect-redis";
import session from "express-session";
import Redis from "ioredis";

export function createSessionMiddleware(redisClient: Redis, configService: ConfigService) {
    return session({
        store: new RedisStore({ client: redisClient, prefix: 'sess' }),
        secret: configService.getOrThrow<string>('session.secret'),
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            maxAge: 1000 * 60 * 60 * 24,
            secure: configService.getOrThrow<string>('app.node') == 'production',
            sameSite: 'lax',

        }
    })
}