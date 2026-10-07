import { Controller, Get, Body, Patch, Param, Delete, Query, ParseIntPipe, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthenticatedGuard } from '../../common/guards/authenticated.guard';
import { ChangePasswordDto } from './dto/password-change.dto';
import { currentUser } from '../../common/decorators/current-user.decorator';
import { User } from './user.entity';
import type { Request } from 'express';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from './role.enum';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) { }

  
  @Patch('change-password')
  @UseGuards(AuthenticatedGuard)
  async change(@Body() dto: ChangePasswordDto, @currentUser() current: User, @Req() request: Request) {
    await this.usersService.change(dto, current);
    await new Promise<void>((resolve, reject) => {
      request.logOut((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
    return { message: "Successfully changed Password, Please Make a login again" }
  }

  @Get(':id')
  @UseGuards(AuthenticatedGuard)
  findOne(@Param('id') id: string, @currentUser() current: User) {
    return this.usersService.findOne(id, current);
  }

  @Get()
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll(
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number) {
    return this.usersService.findAll(page, limit);
  }

  @Patch(':id')
  @UseGuards(AuthenticatedGuard)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @currentUser() current: User) {
    return this.usersService.update(id, updateUserDto, current);
  }

  @Delete(':id')
  @UseGuards(AuthenticatedGuard)
  remove(@Param('id') id: string, @currentUser() current: User) {
    return this.usersService.remove(id, current);
  }
}
