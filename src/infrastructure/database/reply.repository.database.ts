import { Injectable } from "@nestjs/common";
import { IReplyRepo } from "../../modules/replies/replies.repository";
import { CreateReplyDto } from "../../modules/replies/dto/create-reply.dto";
import { UpdateReplyDto } from "../../modules/replies/dto/update-reply.dto";
import { User } from "../../modules/users/user.interface";
import { PrismaService } from "../../prisma/prisma.service";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { UnauthorisedError } from "../../common/errors/UnauthorisedError";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { Role } from "../../modules/users/role.enum";
import { ForbiddenError } from "../../common/errors/ForbiddenError";
import { Reply } from "../../modules/replies/replies.entity";

@Injectable()
export class ReplyRepositoryDatabase implements IReplyRepo {

    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateReplyDto, current: User): Promise<Reply> {
        if (!current || !current.id) {
            throw new UnauthorisedError('Login first')
        }
        const comment = await this.prisma.comment.findUnique({ where: { id: dto.commentId } });
        if (!comment || !comment.id) {
            throw new NotFoundError('comment not found')
        }

        const reply = await this.prisma.reply.create({
            data: {
                content: dto.content,
                commentId: comment.id,
                userId: current.id
            }
        });

        if (!reply) {
            throw new BadRequestError('failed to create')
        }

        return reply;
    }

    async findOne(id: string): Promise<Reply> {
        const reply = await this.prisma.reply.findUnique({ where: { id } });
        if (!reply || !reply.id) {
            throw new NotFoundError('reply not found')
        }

        return reply;
    }

    async update(id: string, dto: UpdateReplyDto, current: User): Promise<Reply> {
        const reply = await this.findOne(id);
        const hasPermission = reply.userId === current.id || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('Forbidden resource');
        }

        const updateReply = await this.prisma.reply.update({
            where: { id: reply.id },
            data: {
                content: dto.content || reply.content
            }
        });

        if (!updateReply) {
            throw new BadRequestError('Failed to update')
        }

        return updateReply;
    }

    async remove(id: string, current: User): Promise<{ message: string; }> {
        const reply = await this.findOne(id);
        const hasPermission = reply.userId === current.id || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('Forbidden resource');
        }
        
        const removeReply = await this.prisma.reply.delete({ where: { id: reply.id } })
        if (!removeReply) {
            throw new BadRequestError('Failed to remove')
        }

        return { message: "successfully removed" }
    }
    
}