import { Injectable } from "@nestjs/common";
import { ILikesRepo } from "../../modules/likes/likes.repository";
import { CreateLikeDto } from "../../modules/likes/dto/create-like.dto";
import { User } from "../../modules/users/user.interface";
import { PrismaService } from "../../prisma/prisma.service";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { UnauthorisedError } from "../../common/errors/UnauthorisedError";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { InternalServerError } from "../../common/errors/InternalServerError";
import { Role } from "../../modules/users/role.enum";
import { Like } from "../../modules/likes/like.entity";

@Injectable()
export class LikeRepositoryDatabase implements ILikesRepo {

    constructor(private readonly prisma: PrismaService) { }

    async like(dto: CreateLikeDto, current: User): Promise<Like> {
        try {
            if (!current || !current.id) {
                throw new UnauthorisedError('Please Login First')
            }
            
            if (dto.articleId) {
                const article = await this.prisma.article.findUnique({
                    where: { id: dto.articleId },
                    include: { likes: true }
                });
    
                if (!article || !article.id) throw new NotFoundError('article not found');
                const likedBefore = article.likes.some((like) => {
                    return like.userId === current.id
                });
    
                if (likedBefore) throw new BadRequestError('You already liked this article')
    
                const like = await this.prisma.like.create({
                    data: {
                        userId: current.id,
                        articleId: article.id
                    }
                });
                if (!like) throw new BadRequestError('Failed to like this article')
                return like as Like
            } else if (dto.commentId) {
                const comment = await this.prisma.comment.findUnique({ where: { id: dto.commentId }, include: { likes: true } });
                if (!comment || !comment.id) throw new NotFoundError('comment not found');
                
                const likedBefore = comment.likes.some((like) => {
                    return like.userId === current.id
                });
                if (likedBefore) throw new BadRequestError('You already liked this comment');
                
                const like = await this.prisma.like.create({
                    data: {
                        userId: current.id,
                        commentId: comment.id
                    }
                });
                
                if (!like) throw new BadRequestError('Failed to like this comment');
                return like as Like;
            } else if (dto.replyId) {
                const reply = await this.prisma.reply.findUnique({ where: { id: dto.replyId }, include: { likes: true } });
                if (!reply || !reply.id) throw new NotFoundError('comment not found');
                
                const likedBefore = reply.likes.some((like) => {
                    return like.userId === current.id
                });
                
                if (likedBefore) throw new BadRequestError('You already liked this reply');
                const like = await this.prisma.like.create({
                    data: {
                        userId: current.id,
                        replyId: reply.id
                    }
                });
                if (!like) throw new BadRequestError('Failed to like this ');
                return like as Like;
            }
            throw new BadRequestError('An article, comment, or reply ID is required');
        } catch (error) {
            throw new InternalServerError(`Internal server error: ${error}`)
        }
    }

    async remove(id: string, current: User): Promise<void> {
        const like = await this.prisma.like.findUnique({
            where: { id }
        });

        if (!like || !like.id) {
            throw new NotFoundError(`like not found`)
        }

        const hasPermission = like.userId === current.id || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new UnauthorisedError('Access Denied')
        }

        await this.prisma.like.delete({ where: { id: like.id } });
    }
}