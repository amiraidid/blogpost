import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { IUSER_REPO } from './users.repository';
import { UserRepositoryDatabase } from '../../infrastructure/database/user.repository.database';
import { AuthService } from '../auth/auth.service';
import { LocalStrategy } from '../../common/strategies/passport.strategy';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from '../../prisma/prisma.module';
import { SessionSerializer } from '../../common/interceptors/sessionSerializer.interceptor';
import { AuthModule } from '../auth/auth.module';
import { CloudinaryModule } from '../../infrastructure/services/cloudinary/cloudinary.module';

@Module({
  imports: [
    PassportModule.register({
      session: true
    }),
    PrismaModule,
    CloudinaryModule,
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
  exports: [UsersService, LocalStrategy]
})
export class UsersModule { }
