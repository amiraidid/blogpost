import { Controller, Get, Body, Patch, Param, Delete, Query, ParseIntPipe, UseGuards, Req, Put, UseInterceptors, UploadedFile } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthenticatedGuard } from '../../common/guards/authenticated.guard';
import { ChangePasswordDto } from './dto/password-change.dto';
import { currentUser } from '../../common/decorators/current-user.decorator';
import type { User } from './user.interface';
import type { Request } from 'express';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from './role.enum';
import { UserMapper } from './users.mapper';
import { skipInterceptor } from '../../common/decorators/skip-interceptor-decorator';
import { RoleChangeDto } from './dto/role-change.dto';
import { FileInterceptor } from '@nestjs/platform-express';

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

  @Patch('change-role')
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async changeRole(@Body() dto: RoleChangeDto, @currentUser() current: User) {
    return this.usersService.changeRole(dto, current)
  }

  @Get(':id')
  @UseGuards(AuthenticatedGuard)
  async findOne(@Param('id') id: string, @currentUser() current: User) {
    const res = await this.usersService.findOne(id, current);
    return UserMapper.toResponse(res);
  }

  @Get()
  @UseGuards(AuthenticatedGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @skipInterceptor()
  async findAll(
    @Query('page', ParseIntPipe) pg: number,
    @Query('limit', ParseIntPipe) lt: number) {
    const result = await this.usersService.findAll(pg, lt);

    const { data, page, limit, total } = result;
    return {
      success: true,
      message: 'Request successful',
      users: UserMapper.toResponseArry(data),
      page,
      limit,
      total,
    };
  }

  @Patch(':id')
  @UseGuards(AuthenticatedGuard)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @currentUser() current: User) {
    const res = await this.usersService.update(id, updateUserDto, current);
    return UserMapper.toResponse(res);
  }

  @Delete(':id')
  @UseGuards(AuthenticatedGuard)
  remove(@Param('id') id: string, @currentUser() current: User) {
    return this.usersService.remove(id, current);
  }

  @Put(':userId')
  @UseGuards(AuthenticatedGuard)
  @UseInterceptors(FileInterceptor('file'))
  async changeProfile(
    @Param('userId') userId: string,
    @currentUser() current: User,
    @UploadedFile() file: Express.Multer.File) {
    return this.usersService.changeProfile(userId, current, file);
  }
}
