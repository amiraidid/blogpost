import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ErrorExceptionFilter } from './common/filters/error.filter';
import passport from 'passport';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './infrastructure/services/redis/redis.constant';
import { createSessionMiddleware } from './common/middlewares/session.middleware';
import { ConfigService } from '@nestjs/config';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  const configService = app.get(ConfigService)
  const redisClient = app.get<Redis>(REDIS_CLIENT);
  app.use(createSessionMiddleware(redisClient, configService))
  app.use(passport.initialize());
  app.use(passport.session());
  
  app.useGlobalInterceptors(new ResponseInterceptor(app.get(Reflector)));
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new ErrorExceptionFilter());
  app.enableCors({ origin: process.env.FRONTEND_URL, credentials: true })

  const config = new DocumentBuilder()
  .setTitle('blogPost')
  .setDescription('the documentation of blogpost\'s apis')
  .setVersion('1.0')
  .addTag('blog')
  .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('blogpost-apis', app, documentFactory);

  await app.listen(process.env.PORT ?? 5020);
}
bootstrap();
