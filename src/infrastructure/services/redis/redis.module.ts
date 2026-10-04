import { Global, Module } from "@nestjs/common";
import { REDIS_CLIENT } from "./redis.constant";
import Redis from 'ioredis'
import { ConfigService } from "@nestjs/config";
import { RedisService } from "./redis.service";

@Global()
@Module({
    providers: [
        {
            provide: REDIS_CLIENT,
            useFactory: async(configService: ConfigService) => {
                return new Redis({
                    host: configService.getOrThrow<string>('redis.host'),
                    port: configService.getOrThrow<number>('redis.port')
                })
            },
            inject: [ConfigService]
        },
        RedisService
    ],
    exports: [RedisService, REDIS_CLIENT]
})

export class RedisModule {}