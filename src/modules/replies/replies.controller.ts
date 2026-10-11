import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { RepliesService } from './replies.service';
import { CreateReplyDto } from './dto/create-reply.dto';
import { UpdateReplyDto } from './dto/update-reply.dto';
import { AuthenticatedGuard } from '../../common/guards/authenticated.guard';
import { currentUser } from '../../common/decorators/current-user.decorator';
import type { User } from '../users/user.interface';

@Controller('replies')
export class RepliesController {
  constructor(private readonly repliesService: RepliesService) {}

  @Post()
  @UseGuards(AuthenticatedGuard)
  create(@Body() dto: CreateReplyDto, @currentUser() current: User) {
    return this.repliesService.create(dto, current);
  }

  @Get(':id')
  @UseGuards(AuthenticatedGuard)
  findOne(@Param('id') id: string) {
    return this.repliesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthenticatedGuard)
  update(@Param('id') id: string, @Body() dto: UpdateReplyDto, @currentUser() current: User) {
    return this.repliesService.update(id, dto, current);
  }

  @Delete(':id')
  @UseGuards(AuthenticatedGuard)
  remove(@Param('id') id: string, @currentUser() current: User) {
    return this.repliesService.remove(id, current);
  }
}
