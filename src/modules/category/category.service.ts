import { Inject, Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ICATEGORY_REPO } from './category.repository';
import type { ICategoryRepo } from './category.repository';
import { } from '../users/user.interface';

@Injectable()
export class CategoryService {

  constructor(@Inject(ICATEGORY_REPO) private readonly categoryRepo: ICategoryRepo) { }

  async create(dto: CreateCategoryDto) {
    return this.categoryRepo.create(dto);
  }

  async findAll(page: number, limit: number) {
    return this.categoryRepo.findAll(page, limit)
  }

  async findOne(id: string) {
    return this.categoryRepo.findOne(id);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    return this.categoryRepo.update(id, dto)
  }

  async remove(id: string) {
    return this.categoryRepo.remove(id)
  }
}
