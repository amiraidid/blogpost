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
import * as bcrypt from 'bcrypt'
import { UserType } from './users.type';
import { User } from './user.entity';

export type UserInput = Omit<UserType, 'id' | 'password' | 'role'>;

@Injectable()
export class UsersService {

  constructor(
    @Inject(IUSER_REPO)
    private readonly userRepo: IUserRepository
  ) { }

  async create(dto: CreateUserDto) {
    const uname = `${dto.lastName.toLocaleLowerCase()}_${Math.floor(Math.random() * 9999)}`
    const data: User = {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      password: dto.password,
      username: uname
    } as User;

    const user = await this.userRepo.create(data);
    return user;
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

  async findByEmail(email: string, current?: UserType) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new NotFoundError('user not found')
    }

    if (current) {
      const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
      if (!hasPermission) {
        throw new ForbiddenError('Access denied')
      }
    }

    return user
  }

  async update(id: string, dto: UpdateUserDto, current: UserType) {
    const user = await this.findOne(id, current);
    if (!user || !user.id) {
      throw new NotFoundError(`Not Found a user with that ID ${id} `)
    }

    if (current) {
      const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
      if (!hasPermission) {
        throw new ForbiddenError('Access denied')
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
      throw new BadRequestError('Failed to update this user')
    }

    return this.userRepo.update(user.id, data as any)
  }

  async remove(id: string, current: UserType) {
    const user = await this.findOne(id, current);
    if (!user || !user.id) {
      throw new NotFoundError(`Not Found a user with that ID ${id} `)
    }

    if (current) {
      const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
      if (!hasPermission) {
        throw new ForbiddenError('Access denied')
      }
    }

    return this.userRepo.remove(user.id);
  }

  async change(dto: ChangePasswordDto, current: UserType) {
    const user = await this.findOne(current.id!);
    if (!user || !user.id) {
      throw new NotFoundError(`user with this ${current.id!} is not found`)
    }

    const verifyPassword = await bcrypt.compare(dto.previous, user.password);
    if (!verifyPassword) {
      throw new BadRequestError('invalid creditials')
    }

    const hash = await bcrypt.hash(dto.new, 10);
    const data = {
      previous: user.password,
      new: hash
    }
    return await this.userRepo.changePassword(data, current as User)
  }
}
