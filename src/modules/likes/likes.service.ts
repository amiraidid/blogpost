import { Inject, Injectable } from '@nestjs/common';
import { CreateLikeDto } from './dto/create-like.dto';
import type { ILikesRepo } from './likes.repository';
import { ILIKE_REPO } from './likes.repository';
import { User } from '../users/user.interface';

@Injectable()
export class LikesService {
  
  constructor(@Inject(ILIKE_REPO) private readonly likesRepo: ILikesRepo) {}

  like(dto: CreateLikeDto, current: User) {
    return this.likesRepo.like(dto, current);
  }

  remove(id: string, current: User) {
    return this.likesRepo.remove(id, current)
  }
}
