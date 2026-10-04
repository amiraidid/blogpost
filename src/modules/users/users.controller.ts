import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe, UseGuards, HttpCode, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthService } from './auth.service';
import { UserLoginDto } from './dto/user-login.dto';
import { LocalAuthGuard } from '../../common/guards/passport.guard';
import { AuthenticatedGuard } from '../../common/guards/authenticated.guard';
import { ChangePasswordDto } from './dto/password-change.dto';
import { currentUser } from '../../common/decorators/current-user.decorator';
import { User } from './user.entity';
import type { Request } from 'express';
import { BadRequestError } from '../../common/errors/BadRequestError';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService
  ) {}

  @Post('auth/create')
  create(@Body() dto: CreateUserDto) {
    return this.authService.signUp(dto);
  }

  @Post('auth/login')
  @HttpCode(200)
  @UseGuards(LocalAuthGuard)
  login(@Body() dto: UserLoginDto) {
    return this.authService.signIn(dto)
  }

  @Get()
  @UseGuards(AuthenticatedGuard)
  findAll(
    @Query('page', ParseIntPipe) page: number, 
    @Query('limit', ParseIntPipe) limit: number) {
    return this.usersService.findAll(page, limit);
  }

  @Patch('change-password')
  @UseGuards(AuthenticatedGuard)
  async change(@Body() dto: ChangePasswordDto, @currentUser() user: User) {
    return this.authService.change(user.id!, dto);
  }

  @Post('auth/logout')
  @HttpCode(200)
  async logout(@Req() request: Request) {
    if (!request.isAuthenticated()) {
      throw new BadRequestError('first make login');
    }

    await new Promise<void>((resolve, reject) => {
      request.logOut((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });

    return { message: 'logged out' };
  }



  @Get(':id')
  @UseGuards(AuthenticatedGuard)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthenticatedGuard)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(AuthenticatedGuard)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
