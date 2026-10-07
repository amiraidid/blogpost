import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import databaseConfig from './config/database.config';
import { envValidationsSchema } from './config/validation';
import { UsersModule } from './modules/users/users.module';
import { PostsModule } from './modules/posts/posts.module';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './prisma/prisma.module';
import redisConfig from './config/redis.config';
import sessionConfig from './config/session.config';
import { RedisModule } from './infrastructure/services/redis/redis.module';
import appConfig from './config/app.config';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, redisConfig, sessionConfig],
      validationSchema: envValidationsSchema
    }),

    JwtModule.register({
      global: true
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    PostsModule,
    RedisModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
