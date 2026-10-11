import { Injectable } from "@nestjs/common";
import { ICommentsRepo } from "../../modules/comments/comments.repository";
import { Comment } from "../../modules/comments/comment.entity";
import { CreateCommentDto } from "../../modules/comments/dto/create-comment.dto";
import { UpdateCommentDto } from "../../modules/comments/dto/update-comment.dto";
import { User } from "../../modules/users/user.interface";
import { PrismaService } from "../../prisma/prisma.service";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { Role } from "../../modules/users/role.enum";
import { ForbiddenError } from "../../common/errors/ForbiddenError";

@Injectable()
export class CommentRepositoryDatabase implements ICommentsRepo {
    
    constructor(private readonly prisma: PrismaService ) {}

    async create(dto: CreateCommentDto, current: User): Promise<Comment> {
        const [user, post] = await this.prisma.$transaction([
            this.prisma.user.findUnique({ where: { id: current.id } }),
            this.prisma.article.findUnique({ where: { id: dto.postId } })
        ]);

        if (!user || !post) throw new NotFoundError('Not Found');

        const comment = await this.prisma.comment.create({
            data: {
                content: dto.content,
                userId: user.id,
                postId: post.id,
            }
        });

        if (!comment) throw new BadRequestError(`Failed to create comment`);
        return comment as Comment;
    }
    
    async findOne(id: string): Promise<Comment> {
        const comment = await this.prisma.comment.findUnique({ where: { id } });
        if (!comment || !comment.id) {
            throw new NotFoundError(`comment not found`)
        }

        return comment as Comment;
    }
    
    async findAll(page: number, limit: number, postId?: string): Promise<{ data: Comment[]; page: number; limit: number; total: number; }> {
        const p = page <= 0 ? 1 : page;
        const l = limit <= 0 ? 10 : limit;

        const [data, total] = await this.prisma.$transaction([
            this.prisma.comment.findMany({
                where: { postId },
                take: l,
                skip: (p - 1) * l,
                orderBy: { createdAt: 'desc' },
                include: { likes: true }
            }),
            this.prisma.comment.count({
                where: { postId }
            })
        ]);

        return {
            data: data.map((d) => ({
                ...d,
                likes: d.likes as any,
                createdAt: d.createdAt as Date
            })),
            page: p,
            limit: l,
            total
        }

    }
    
    async update(id: string, dto: UpdateCommentDto): Promise<Comment> {
        const comment = await this.findOne(id);
        const updateComment = await this.prisma.comment.update({
            where: { id: comment.id, userId: comment.userId },
            data: {
                content: dto.content || comment.content
            }
        });

        if (!updateComment) {
            throw new BadRequestError(`Failed to update`)
        }

        return updateComment as Comment;
    }
    
    async remove(id: string, current: User): Promise<{ message: string; }> {
        const comment = await this.findOne(id);
        const article = await this.prisma.article.findUnique({ where: { id: comment.postId } });
        if (!article || !article.id) {
            throw new NotFoundError(`Article not found`)
        }
        const hasPermission = current.id === comment.userId || current.id === article.authorId || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('You don\'t have the permissions to delete this comment')
        }

        const removeComment = await this.prisma.comment.delete({ where: { id: comment.id } });
        if (!removeComment) throw new BadRequestError('`Failed to delete');
        return { message: `successfully deleted this ${id} comment` }
    }
    
}