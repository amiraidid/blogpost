import { User } from "../users/user.interface";
import { Article } from "./articles.interface";
import { ChangeArticleStatusDto } from "./dto/change-article-status.dto";
import { CreateArticleDto } from "./dto/create-article.dto";
import { UpdateArticleDto } from "./dto/update-article.dto";

export interface IArticleRepository {
    create(dto: CreateArticleDto, files: Express.Multer.File[], current: User): Promise<Article>;
    findOne(articleId: string, current: User): Promise<Article>;
    findAll(page: number, limit: number): Promise<{data: Article[], page: number, limit: number, total: number}>;
    update(articleId: string, dto: UpdateArticleDto, current: User, files?: Express.Multer.File[]): Promise<Article>;
    remove(articleId: string, current: User): Promise<{message: string}>;
    publish(dto: ChangeArticleStatusDto, current: User): Promise<{message: string}>;
    unpublish(dto: ChangeArticleStatusDto, current: User): Promise<{message: string}>;
}

export const IARTICLE_REPOSITORY = Symbol("IARTICLE_REPOSITORY");