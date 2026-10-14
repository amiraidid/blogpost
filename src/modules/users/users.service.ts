import { Inject, Injectable } from '@nestjs/common';
import { CreateUserDto } from '../auth/dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { IUSER_REPO } from './users.repository';
import type { IUserRepository } from './users.repository';
import { NotFoundError } from '../../common/errors/NotFoundError';
import { BadRequestError } from '../../common/errors/BadRequestError';
import { Role } from './role.enum';
import { ForbiddenError } from '../../common/errors/ForbiddenError';
import { ChangePasswordDto } from './dto/password-change.dto';
import { UserType } from './users.type';
import { User } from './user.interface';
import { RoleChangeDto } from './dto/role-change.dto';

export type UserInput = Omit<UserType, 'id' | 'password' | 'role'>;

@Injectable()
export class UsersService {

  constructor(
    @Inject(IUSER_REPO)
    private readonly userRepo: IUserRepository
  ) { }

  async create(dto: CreateUserDto, file?: Express.Multer.File) {
    return this.userRepo.create(dto as User, file);
  }

  findAll(page: number, limit: number) {
    return this.userRepo.findAll(page, limit)
  }

  async findOne(id: string, current?: UserType) {
    const user = await this.userRepo.findOne(id);

    if (!user || !user.id) {
      throw new NotFoundError('user not found')
    }

    if (current) {
      const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
      if (!hasPermission) {
        throw new ForbiddenError('Access denied')
      }
    }


    return user;
  }

  async findByEmail(email: string, current?: User) {
    return this.userRepo.findByEmail(email, current)
  }

  async update(id: string, dto: UpdateUserDto, current: UserType) {
    const user = await this.findOne(id, current);
    if (!user || !user.id) {
      throw null
    }

    if (current) {
      const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
      if (!hasPermission) {
        throw null;
      }
    }

    const data: UserType = {
      ...user,
      firstName: dto.firstName || user.firstName,
      lastName: dto.lastName || user.lastName,
      email: dto.email || user.email,
      username: user.username,
    }

    if (!data) {
      throw null;
    }

    return this.userRepo.update(user.id, data as any)
  }

  async remove(id: string, current: User) {
    return this.userRepo.remove(id, current);
  }

  async change(dto: ChangePasswordDto, current: User) {
    return this.userRepo.changePassword(dto, current)
  }

  changeRole(dto: RoleChangeDto, current?: User) {
    return this.userRepo.changeRole(dto, current)
  }

  changeProfile(userId: string, current: User, file: Express.Multer.File) {
    return this.userRepo.changeProfile(userId, current, file)
  }
}
