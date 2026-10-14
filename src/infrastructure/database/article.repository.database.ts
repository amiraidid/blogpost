import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { IArticleRepository } from "../../modules/articles/articles.repository";
import { Article } from "../../modules/articles/articles.interface";
import { Role } from "../../modules/users/role.enum";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { Prisma } from "@prisma/client";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { CreateArticleDto } from "../../modules/articles/dto/create-article.dto";
import { generateSlug } from "../../common/utils/generate-slug";
import { ArticleStatus } from "../../modules/articles/articles.enum";
import { UpdateArticleDto } from "../../modules/articles/dto/update-article.dto";
import { User } from "../../modules/users/user.interface";
import { ForbiddenError } from "../../common/errors/ForbiddenError";
import { ChangeArticleStatusDto } from "../../modules/articles/dto/change-article-status.dto";
import { CloudinaryService } from "../services/cloudinary/cloudinary.service";

@Injectable()
export class ArticleRepositoryDatabase implements IArticleRepository {
// 
    constructor(
        private readonly prisma: PrismaService,
        private readonly cloudinary: CloudinaryService
    ) { }

    async create(dto: CreateArticleDto, files: Express.Multer.File[], current: User): Promise<Article> {
        const { title, content, categoryId } = dto;
        if (!title || !content || !categoryId) {
            throw new BadRequestError('Fill All the required fields')
        }

        try {
            const author = await this.prisma.user.findUnique({
                where: { id: current.id, role: { in: [Role.ADMIN, Role.AUTHOR] } }
            });
    
            if (!author || !author.id) {
                throw new NotFoundError('author not found')
            }

            const category = await this.prisma.category.findUnique({ where: { id: categoryId } });
            if (!category || !category.id) throw new NotFoundError(`category not found`)
    
            const slug = generateSlug(title)
            const checkSlug = await this.prisma.article.findUnique({
                where: { slug: slug }
            });
            if (checkSlug) {
                throw new BadRequestError(`Article with this ${slug} is existing`)
            }

            const createdArticle = await this.prisma.article.create({
                data: {
                    title,
                    content,
                    slug,
                    authorId: author.id,
                    categoryId: category.id,
                    isPublished: false,
                    status: ArticleStatus.DRAFT
                }
            });
    
            if (!createdArticle) {
                throw new BadRequestError(`Failed to create this article titled ${dto.title}`);
            }

            const upload = await this.cloudinary.uploadMultipleImages(files);
    
            if (!upload) {
                throw new BadRequestError('An Error occurred')
            }
            for (const file of upload) {
                await this.prisma.media.create({
                    data: {
                        fileUrl: file.secure_url,
                        filePublicId: file.public_id,
                        uploaderId: createdArticle.authorId,
                        articleId: createdArticle.id,
                        version: file.version,
                    }
                });
            }
    
            return createdArticle as unknown as Article
        } catch (error) {
            console.error(error);
            throw error
        }
    }

    async findOne(articleId: string, current: User): Promise<Article> {
        const article = await this.prisma.article.findUnique({
            where: { id: articleId }
        });

        if (!article || !article) {
            throw new NotFoundError('article not found');
        }

        const hasPermission = current.id === article.id || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('Forbidden Resource')
        }

        return article as unknown as Article;
    }

    async findAll(page: number, limit: number): Promise<{ data: Article[]; page: number; limit: number; total: number; }> {
        const p = page < 1 ? 1 : page;
        const l = limit < 1 ? 10 : limit;

        const [data, total] = await this.prisma.$transaction([
            this.prisma.article.findMany({
                take: l,
                skip: (page - 1) * l,
                orderBy: { createdAt: 'desc' }
            }),
            this.prisma.article.count()
        ]);

        return {
            data: data.map((article) => {
                return article as unknown as Article
            }),
            page: p,
            limit: l,
            total
        }

    }

    async update(articleId: string, dto: UpdateArticleDto, current: User, files?: Express.Multer.File[], ): Promise<Article> {
        const article = await this.prisma.article.findUnique({
            where: { id: articleId },
        });

        if (!article || !article.id) {
            throw new NotFoundError("")
        }

        const hasPermission = current.id === article.id || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('Forbidden Resource')
        }
        
        if (files) {
            const removeImageFromCloudinary = await this.cloudinary.deleteFile(dto.filePublicId);
            if (!removeImageFromCloudinary) {
                throw new BadRequestError('Failed to delete this image cloudinary')
            }

            const img = await this.prisma.media.findFirst({ where: { filePublicId: dto.filePublicId } });
            if (!img || !img.id) {
                throw new NotFoundError('image not found')
            }

            const removeImageFromDB = await this.prisma.media.delete({ where: { id: img.id } });
            if (!removeImageFromDB) {
                throw new BadRequestError('Failed to delete this image')
            }

            const uploadFiles = await this.cloudinary.uploadMultipleImages(files)
            if (!uploadFiles) throw new BadRequestError('Failed to upload files to cloudinary')
        }

        const updatedArticle = await this.prisma.article.update({
            where: { id: article.id },
            data: {
                ...article,
                title: dto.title || article.title,
                content: dto.content || article.content,
                categoryId: dto.categoryId || article.categoryId,
                authorId: dto.authorId || article.authorId
            }
        });

        if (!updatedArticle) {
            throw new BadRequestError(`Failed to update this ${article.title}`);
        }

        return updatedArticle as unknown as Article;
    }

    async remove(articleId: string, current: User): Promise<{ message: string; }> {
        const article = await this.prisma.article.findUnique({
            where: { id: articleId },
            include: { images: true }
        });

        if (!article || !article.id) {
            throw new NotFoundError('article not found')
        }

        const hasPermission = current.id == article.authorId || current.role === Role.ADMIN;


        if (!hasPermission) {
            throw new ForbiddenError('Forbidden Resource')
        }

        const medias = article.images ?? [];
        for (const media of medias) {
            const e = await this.cloudinary.deleteFile(media.filePublicId);
            if (!e) throw new BadRequestError(`failed to remove this file ${media.filePublicId}`);

            await this.prisma.media.delete({ where: { id: media.id } });
        }

        await this.prisma.article.delete({
            where: { id: article.id }
        });

        return { message: 'successfully removed' }
    }

    async publish(dto: ChangeArticleStatusDto, current: User): Promise<{ message: string; }> {
        const { articleId, status } = dto;

        if (!articleId || !status) {
            throw new BadRequestError('Fill all Required Fields')
        }

        const article = await this.prisma.article.findUnique({
            where: { id: articleId }
        });

        if (!article || !article.id) {
            throw new NotFoundError('Article not found')
        }

        const hasPermission = current.id === article.authorId || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('Forbidden Resource')
        }

        if (article.status === ArticleStatus.PUBLISHED) {
            throw new BadRequestError('article is already published')
        }

        const publish = await this.prisma.article.update({
            where: { id: article.id },
            data: {
                ...article,
                status: status as unknown as ArticleStatus,
                isPublished: true
            }
        });

        if (!publish) {
            throw new BadRequestError(`Failed to publish this article ${article.id}`)
        }

        return { message: 'successfully published' }
    }

    async unpublish(dto: ChangeArticleStatusDto, current: User): Promise<{ message: string; }> {

        const { articleId, status } = dto;
        if (!articleId || !status) {
            throw new BadRequestError('Fill all Required Fields')
        }

        const article = await this.prisma.article.findUnique({
            where: { id: articleId }
        });

        if (!article || !article.id) {
            throw new NotFoundError('Article not found')
        }

        const hasPermission = current.id === article.authorId || current.role === Role.ADMIN;
        if (!hasPermission) {
            throw new ForbiddenError('Forbidden Resource')
        }

        if (article.status === ArticleStatus.DRAFT) {
            throw new BadRequestError('article is already unpublished')
        }

        const unpublish = await this.prisma.article.update({
            where: { id: article.id },
            data: {
                ...article,
                status: status as unknown as ArticleStatus,
                isPublished: false,
            }
        });

        if (!unpublish) {
            throw new BadRequestError(`Failed to unpublish this article ${article.id}`)
        }

        return { message: 'successfully unpublished' }
    }

}