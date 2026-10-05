import { Injectable } from "@nestjs/common";
import { User } from "../../modules/users/user.entity";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { PrismaService } from "../../prisma/prisma.service";
import { IUserRepository } from "../../modules/users/users.repository";
import { UserType } from "../../modules/users/users.type";

@Injectable()
export class UserRepositoryDatabase implements IUserRepository {
    constructor(private prisma: PrismaService) { }
    
    async create(user: User): Promise<User> {
        const user_exists = await this.prisma.user.findFirst({ 
            where: { email: user.email }
        });

        if (user_exists) {
            throw new BadRequestError(`user with this ${user.email} already exist`)
        }

        

        const newUser =  this.prisma.user.create({
            data: {
                ...user
            }
        });

        return newUser as unknown as User;
    }
    
    async update(id: string, user: User): Promise<User> {
        const u = await this.prisma.user.findUnique({ where: { id }});
        if (!u || !u.id) {
            throw new NotFoundError(`user with this ${id} is not found`)
        }

        const updatedUser = await this.prisma.user.update({
            where: { id: u.id },
            data: {
                ...user
            }
        });

        if (!updatedUser) {
            throw new BadRequestError('Failed to update user')
        }

        return updatedUser as User;
    }
    
    async findOne(id: string): Promise<User> {
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user || !user.id) {
            throw new NotFoundError('user not found')
        }

        return user as unknown as User;
    }
    
    async findByEmail(email: string): Promise<User> {
        const user = await this.prisma.user.findFirst({
            where: { email }
        });

        if (!user || !user.email) {
            throw new NotFoundError('user not found')
        }

        return user as User
    }
    
    async findAll(page: number, limit: number): Promise<{ data: UserType[]; page: number; limit: number; total: number; }> {
        if(page < 1) throw new BadRequestError('');

        const p = page < 1 ? 1 : page;
        const l = limit < 1 ? 10 : limit;
        const [data, total] = await this.prisma.$transaction([
            this.prisma.user.findMany({
                skip: (p - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            this.prisma.user.count()
        ]);

        return {
            data: data.map(user => {
                return user as UserType
            }),
            page: p, 
            limit: l,
            total,
        }
    }
    
    async remove(id: string): Promise<{ message: string; }> {
        const user = await this.findOne(id);
        await this.prisma.user.delete({
            where: { id: user.id }
        });
        return { message: `successfully remove user with this ${id}` }
    }

    async changePassword(data: { previous: string; new: string; }, current: User): Promise<{ message: string; }> {
        const user = await this.prisma.user.findUnique({ where: { id: current.id }});
        if (!user) {
            throw new NotFoundError('user not found')
        }

        const update = await this.prisma.user.update({
            where: { id: user.id },
            data: {
                ...user,
                password: data.new
            }
        });

        if (!update) {
            throw new BadRequestError('failed to change your password')
        }

        return { message: 'you successfully changed your password'}
    }

}