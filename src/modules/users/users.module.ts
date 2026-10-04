import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { IUSER_REPO } from './users.repository';
import { UserRepositoryDatabase } from '../../infrastructure/database/user.repository.database';
import { AuthService } from './auth.service';
import { LocalStrategy } from '../../common/strategies/passport.strategy';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from '../../prisma/prisma.module';
import { SessionSerializer } from '../../common/interceptors/sessionSerializer.interceptor';

@Module({
  imports: [
    PassportModule.register({
      session: true
    }),
    PrismaModule,
  ],
  controllers: [UsersController],
  providers: [
    {
      provide: IUSER_REPO,
      useClass: UserRepositoryDatabase
    },
    UsersService,
    AuthService,
    LocalStrategy,
    SessionSerializer,
  ],
  exports: [UsersService, AuthService, LocalStrategy]
})
export class UsersModule { }
