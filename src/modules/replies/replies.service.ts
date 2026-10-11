import { Inject, Injectable } from '@nestjs/common';
import { CreateReplyDto } from './dto/create-reply.dto';
import { UpdateReplyDto } from './dto/update-reply.dto';
import * as repliesRepository from './replies.repository';
import { User } from '../users/user.interface';

@Injectable()
export class RepliesService {
  constructor(@Inject(repliesRepository.IREPLY_REPO) private readonly replyRepo: repliesRepository.IReplyRepo) {}
  create(dto: CreateReplyDto, current: User) {
    return this.replyRepo.create(dto, current);
  }

  findOne(id: string) {
    return this.replyRepo.findOne(id);
  }

  update(id: string, dto: UpdateReplyDto, current: User) {
    return this.replyRepo.update(id, dto, current);
  }

  remove(id: string, current: User) {
    return this.replyRepo.remove(id, current)
  }
}
