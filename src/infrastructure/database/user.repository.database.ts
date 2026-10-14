import { Injectable } from "@nestjs/common";
import { User } from "../../modules/users/user.interface";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { PrismaService } from "../../prisma/prisma.service";
import { IUserRepository } from "../../modules/users/users.repository";
import * as bcrypt from 'bcrypt';
import { Role } from "../../modules/users/role.enum";
import { ForbiddenError } from "../../common/errors/ForbiddenError";
import { RoleChangeDto } from "../../modules/users/dto/role-change.dto";
import { CloudinaryService } from "../services/cloudinary/cloudinary.service";
import { UnauthorisedError } from "../../common/errors/UnauthorisedError";

@Injectable()
export class UserRepositoryDatabase implements IUserRepository {
    constructor(
        private prisma: PrismaService,
        private readonly cloudinary: CloudinaryService
    ) { }

    async create(user: User, file?: Express.Multer.File): Promise<User> {
        const user_exists = await this.prisma.user.findFirst({
            where: { email: user.email }
        });

        if (user_exists) {
            throw new BadRequestError(`user with this ${user.email} already exist`)
        }

        let username = `${user.lastName.toLocaleLowerCase()}_${Math.floor(Math.random() * 9999)}`
        const isTaken = await this.prisma.user.findFirst({
            where: { username: username }
        });

        while(isTaken) {
           username = `${user.lastName.toLocaleLowerCase()}_${Math.floor(Math.random() * 99999)}`
        }
        
        
        const newUser = this.prisma.user.create({
            data: {
                ...user,
                username: username
            }
        });
        if (!newUser) {
            throw new BadRequestError('failed to create this user')
        }
        
        if (file) {
            const upload = await this.cloudinary.uploadImage(file);
            if (!upload) {
                throw new BadRequestError('Failed to upload this file')
            }
            
            const profile = await this.prisma.profile.create({
                data: {
                    fileUrl: upload.secure_url,
                    version: upload.version,
                    filePublicId: upload.public_id,
                    userId: (await newUser).id
    
                }
            });

            if (!profile) {
                throw new BadRequestError('Failed to create this profile')
            }
        }

        return newUser as unknown as User;
    }

    async update(id: string, user: User): Promise<User> {
        const u = await this.prisma.user.findUnique({ where: { id } });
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

    async findByEmail(email: string, current?: User): Promise<User> {
        const user = await this.prisma.user.findFirst({
            where: { email }
        });

        if (!user || !user.email) {
            throw new NotFoundError('user not found')
        }

        if (current) {
            const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
            if (!hasPermission) {
                throw new ForbiddenError('Access denied')
            }
        }

        return user as User
    }

    async findAll(page: number, limit: number): Promise<{ data: User[]; page: number; limit: number; total: number; }> {
        
        const p = page < 1 ? 1 : page;
        const l = limit < 1 ? 10 : limit;

        if (l > 100) throw new BadRequestError('Invalid value')

        const [data, total] = await this.prisma.$transaction([
            this.prisma.user.findMany({
                skip: (p - 1) * l,
                take: l,
                orderBy: { createdAt: 'desc' }
            }),
            this.prisma.user.count()
        ]);

        return {
            data: data.map(user => {
                return user as User
            }),
            page: p,
            limit: l,
            total,
        }
    }

    async remove(id: string, current?: User): Promise<{ message: string; }> {
        const user = await this.findOne(id);

        if (current) {
            const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
            if (!hasPermission) {
                throw new ForbiddenError('Access denied')
            }
        }

        await this.prisma.user.delete({
            where: { id: user.id }
        });

        return { message: `successfully remove user with this ${id}` }
    }

    async changePassword(data: { userId: string, previous_password: string; confirm_previous: string; new_password: string; }, current?: User): Promise<{ message: string; }> {
        const { userId, previous_password, confirm_previous, new_password } = data;
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        
        if (!user) {
            throw new NotFoundError('user not found')
        }

        if (current) {
            const hasPermission = current?.id === user.id || current?.role === Role.ADMIN;
            if (!hasPermission) {
                throw new ForbiddenError('Access denied')
            }
        }

        if (previous_password !== confirm_previous) {
            throw new BadRequestError('Failed to confirm your previous password')
        }

        const verifyPassword = await bcrypt.compare(previous_password, user.password);
        if (!verifyPassword) {
            throw new BadRequestError('Invalid creditials')
        }
        const salt = await bcrypt.genSalt()
        const hashedPassword = await bcrypt.hash(new_password, salt);
        const previous_new_verify = await bcrypt.compare(previous_password, hashedPassword);
        if (previous_new_verify) {
            throw new BadRequestError('Please use different password')
        }

        const update = await this.prisma.user.update({
            where: { id: user.id },
            data: {
                ...user,
                password: hashedPassword
            }
        });

        if (!update) {
            throw new BadRequestError('Failed to change your password')
        }

        return { message: 'You successfully changed your password' }
    }

    async changeRole(data: RoleChangeDto, current?: User): Promise<{ message: string; }> {
        const user = await this.prisma.user.findUnique({
            where: { id: data.userId }
        });

        if (!user || !user.id) {
            throw new NotFoundError('user not found')
        }

        if (current && current.role !== Role.ADMIN) {
            throw new ForbiddenError('Access Denied')
        }

        const updateRole = await this.prisma.user.update({
            where: { id: user.id },
            data: {
                ...user,
                role: data.role,
            }
        });

        if (!updateRole) {
            throw new BadRequestError(`Failed to update this user\'s ${user.id} role`);
        }

        return { message: 'successfully updated' }
    }

    async changeProfile(userId: string, current: User, file: Express.Multer.File): Promise<{ message: string; }> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { profiles: true }
        });

        if (!user || !user.id) {
            throw new NotFoundError('user not foundd')
        }
        
        const hasPermission = current.id === user.id || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('Access denied');
        }

        if (user.profiles) {
            const public_id = user.profiles.filePublicId;
            const removeImageFromCloudinary= await this.cloudinary.deleteFile(public_id);
            if (!removeImageFromCloudinary) throw new BadRequestError('Failed to remove profile image');

            const removedProfileFromDB = await this.prisma.profile.delete({ where: { id: user.profiles.id } });
            if (!removedProfileFromDB) throw new BadRequestError('Failed to remove profile');
        }

        const uploadFile = await this.cloudinary.uploadImage(file);
        if (!uploadFile) {
            throw new BadRequestError('Failed to add profile image');
        }

        const profile = await this.prisma.profile.create({
            data: {
                fileUrl: uploadFile.secure_url,
                filePublicId: uploadFile.public_id,
                version: uploadFile.version,
                userId: user.id
            }
        });

        if(!profile) {
            throw new BadRequestError('Failed to change your profile')
        }

        return { message: 'successfully you changed profile' }
    }
}