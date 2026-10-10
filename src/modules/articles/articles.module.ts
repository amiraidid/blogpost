import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ArticlesService } from './articles.service';
import { PrismaService } from '../../prisma/prisma.service';
import { IARTICLE_REPOSITORY } from './articles.repository';
import { ArticleRepositoryDatabase } from '../../infrastructure/database/article.repository.database';
import { ArticlesController } from './articles.controller';
import { CloudinaryService } from '../../infrastructure/services/cloudinary/cloudinary.service';
import { CloudinaryModule } from '../../infrastructure/services/cloudinary/cloudinary.module';


@Module({
  imports: [PrismaModule, CloudinaryModule],
  controllers: [ArticlesController],
  providers: [
    ArticlesService, PrismaService,
    {
      provide: IARTICLE_REPOSITORY,
      useClass: ArticleRepositoryDatabase
    },
  ],
  exports: [ArticlesService]
})
export class ArticleModule {}
