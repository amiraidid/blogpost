import { Controller, Post, Body, Param, Delete, UseGuards } from '@nestjs/common';
import { LikesService } from './likes.service';
import { CreateLikeDto } from './dto/create-like.dto';
import { currentUser } from '../../common/decorators/current-user.decorator';
import type { User } from '../users/user.interface';
import { AuthenticatedGuard } from '../../common/guards/authenticated.guard';

@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post()
  @UseGuards(AuthenticatedGuard)
  like(@Body() dto: CreateLikeDto, @currentUser() current: User) {
    return this.likesService.like(dto, current);
  }

  @Delete(':id')
  @UseGuards(AuthenticatedGuard)
  remove(@Param('id') id: string, @currentUser() current: User) {
    return this.likesService.remove(id, current);
  }
}
