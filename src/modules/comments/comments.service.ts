import { Inject, Injectable } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import type { ICommentsRepo } from './comments.repository';
import { ICOMMENT_REPO } from './comments.repository';
import { User } from '../users/user.interface';

@Injectable()
export class CommentsService {

  constructor(@Inject(ICOMMENT_REPO) private readonly commentRepo: ICommentsRepo) {}

  create(dto: CreateCommentDto, current: User) {
    return this.commentRepo.create(dto, current)
  }

  findAll(page: number, limit: number) {
    return this.commentRepo.findAll(page, limit)
  }

  findOne(id: string) {
    return this.commentRepo.findOne(id);
  }

  update(id: string, dto: UpdateCommentDto, current: User) {
    return this.commentRepo.update(id, dto, current)
  }

  remove(id: string, current: User) {
    return this.commentRepo.remove(id, current)
  }
}
