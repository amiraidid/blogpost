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

        return user as unknown as User;
    }
    
    async findAll(page: number, limit: number): Promise<{ data: UserType[]; page: number; limit: number; total: number; }> {
        const [data, total] = await this.prisma.$transaction([
            this.prisma.user.findMany({
                skip: page - 1,
                take: page,
            }),
            this.prisma.user.count()
        ]);

        return {
            data: data.map(user => {
                return user as UserType
            }),
            page, 
            limit,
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


}