import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import databaseConfig from './config/database.config';
import { envValidationsSchema } from './config/validation';
import { UsersModule } from './modules/users/users.module';
import { ArticleModule } from './modules/articles/articles.module';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './prisma/prisma.module';
import redisConfig from './config/redis.config';
import sessionConfig from './config/session.config';
import { RedisModule } from './infrastructure/services/redis/redis.module';
import appConfig from './config/app.config';
import { AuthModule } from './modules/auth/auth.module';
import { CategoryModule } from './modules/category/category.module';
import { CommentsModule } from './modules/comments/comments.module';
import { RepliesModule } from './modules/replies/replies.module';
import { LikesModule } from './modules/likes/likes.module';
import { TranslationsModule } from './modules/translations/translations.module';
import cloudinaryConfig from './config/cloudinary.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, redisConfig, sessionConfig, cloudinaryConfig],
      validationSchema: envValidationsSchema
    }),

    JwtModule.register({
      global: true
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ArticleModule,
    RedisModule,
    CategoryModule,
    CommentsModule,
    RepliesModule,
    LikesModule,
    TranslationsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
