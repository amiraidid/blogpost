import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';
import { ICATEGORY_REPO } from './category.repository';
import { CategoryRepositoryDatabase } from '../../infrastructure/database/category.repository.database';

@Module({
  imports: [PrismaModule],
  controllers: [CategoryController],
  providers: [
    CategoryService, PrismaService,
    {
      provide: ICATEGORY_REPO,
      useClass: CategoryRepositoryDatabase
    }
  ],

  exports: [CategoryService]
})
export class CategoryModule {}
