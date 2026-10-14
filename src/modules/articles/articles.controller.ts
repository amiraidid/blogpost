import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, ParseIntPipe, Put, UseInterceptors, UploadedFile, UploadedFiles } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { AuthenticatedGuard } from '../../common/guards/authenticated.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../users/role.enum';
import { currentUser } from '../../common/decorators/current-user.decorator';
import type { User } from '../users/user.interface';
import { ChangeArticleStatusDto } from './dto/change-article-status.dto';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import express from 'express';
import multer from 'multer';


@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) { }

  @Post()
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.AUTHOR)
  @UseInterceptors(FilesInterceptor('images', 10))
  create(@Body() dto: CreateArticleDto, @UploadedFiles() images: Express.Multer.File[], @currentUser() current: User) {
    return this.articlesService.create(dto, images, current);
  }

  @Get()
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.AUTHOR)
  findAll(
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
  ) {
    return this.articlesService.findAll(page, limit);
  }

  @Get(':id')
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findOne(@Param('id') id: string, @currentUser() current: User) {
    return this.articlesService.findOne(id, current);
  }

  @Patch(':id')
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.AUTHOR)
  @UseInterceptors(FilesInterceptor('files', 10))
  update(
    @Param('id') id: string, 
    @Body() dto: UpdateArticleDto, 
    @currentUser() current: User,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    return this.articlesService.update(id, dto, current, files);
  }

  @Delete(':id')
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.AUTHOR)
  remove(@Param('id') id: string, @currentUser() current: User) {
    return this.articlesService.remove(id, current);
  }

  @Put('publish')
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.AUTHOR)
  async publish(@Body() dto: ChangeArticleStatusDto, @currentUser() current: User) {
    return this.articlesService.publishArticle(dto, current)
  }

  @Put('unPublish')
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.AUTHOR)
  async unPublish(@Body() dto: ChangeArticleStatusDto, @currentUser() current: User) {
    return this.articlesService.unPublishArticle(dto, current)
  }
}
