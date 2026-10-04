import { Inject, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { IUSER_REPO } from './users.repository';
import type { IUserRepository } from './users.repository';
import { User } from './user.entity';
import { NotFoundError } from '../../common/errors/NotFoundError';
import { BadRequestError } from '../../common/errors/BadRequestError';

export type UserInput = Omit<User, 'id' | 'role' | 'created' | 'updated'>;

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

  async findOne(id: string) {
    const user = await this.userRepo.findOne(id);

    if (!user || !user.id) {
      throw new NotFoundError('user not found')
    }

    return user;
  }

  async findByEmail(email: string) {
    return  this.userRepo.findByEmail(email);
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.findOne(id);
    if (!user || !user.id) {
      throw new NotFoundError(`Not Found a user with that ID ${id} `)
    }

    const data: UserInput = {
      ...user,
      firstName: dto.firstName || user.firstName,
      lastName: dto.lastName || user.lastName,
      email: dto.email || user.email,
      username: dto.username || user.username,
    }

    if (!data) {
      throw new BadRequestError('Failed to update this user')
    }

    return this.userRepo.update(user.id, data as User)
  }

  async remove(id: string) {
    const user = await this.findOne(id);
    if (!user || !user.id) {
      throw new NotFoundError(`Not Found a user with that ID ${id} `)
    }

    return this.userRepo.remove(user.id);
  }
}
