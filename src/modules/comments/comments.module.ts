import { Module } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { ICOMMENT_REPO } from './comments.repository';
import { CommentRepositoryDatabase } from '../../infrastructure/database/comment.repository.database';

@Module({
  imports: [PrismaModule],
  controllers: [CommentsController],
  providers: [
    CommentsService, PrismaService,
    {
      provide: ICOMMENT_REPO,
      useClass: CommentRepositoryDatabase
    }
  ],
  exports: [CommentsService],
})
export class CommentsModule {}
