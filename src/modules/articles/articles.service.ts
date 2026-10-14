import { Inject, Injectable } from '@nestjs/common';
import { IARTICLE_REPOSITORY } from './articles.repository';
import type { IArticleRepository } from './articles.repository';
import { Article } from './articles.interface';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { User } from '../users/user.interface';
import { ChangeArticleStatusDto } from './dto/change-article-status.dto';

@Injectable()
export class ArticlesService {

  constructor(@Inject(IARTICLE_REPOSITORY) private readonly articleRepo: IArticleRepository) { }

  async create(dto: CreateArticleDto, files: Express.Multer.File[], current: User) {
    return this.articleRepo.create(dto, files, current);
  }

  async findAll(page: number, limit: number) {
    return this.articleRepo.findAll(page, limit)
  }

  async findOne(id: string, current: User) {
    return this.articleRepo.findOne(id, current);
  }

  async update(id: string, dto: UpdateArticleDto, current: User, files?: Express.Multer.File[]) {
    return this.articleRepo.update(id, dto, current, files);
  }

  async remove(id: string, current: User) {
    return this.articleRepo.remove(id, current)
  }

  async publishArticle(dto: ChangeArticleStatusDto, current: User) {
    return this.articleRepo.publish(dto, current);
  }
  async unPublishArticle(dto: ChangeArticleStatusDto, current: User) {
    return this.articleRepo.unpublish(dto, current);
  }
}
