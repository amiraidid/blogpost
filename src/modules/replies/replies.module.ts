import { Module } from '@nestjs/common';
import { RepliesService } from './replies.service';
import { RepliesController } from './replies.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { IREPLY_REPO } from './replies.repository';
import { ReplyRepositoryDatabase } from '../../infrastructure/database/reply.repository.database';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  imports: [PrismaModule],
  controllers: [RepliesController],
  providers: [
    RepliesService, PrismaService,
    {
      provide: IREPLY_REPO,
      useClass: ReplyRepositoryDatabase
    }
  ],
  exports: [RepliesService]
})
export class RepliesModule {}
