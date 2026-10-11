import { Module } from '@nestjs/common';
import { LikesService } from './likes.service';
import { LikesController } from './likes.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { ILIKE_REPO } from './likes.repository';
import { LikeRepositoryDatabase } from '../../infrastructure/database/like.repository.database';

@Module({
  imports: [PrismaModule],
  controllers: [LikesController],
  providers: [
    LikesService, PrismaService,
    {
      provide: ILIKE_REPO,
      useClass: LikeRepositoryDatabase
    }
  ],
  exports: [LikesService],
})
export class LikesModule {}
