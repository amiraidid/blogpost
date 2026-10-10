import { ArticleStatus } from "./articles.enum";

export interface Article {
    id?: string;
    slug: string;
    title: string;
    content: string;
    images: string[];
    isPublished: boolean;
    status: ArticleStatus;
    authorId: string;
    categoryId: string;
    tags: string[];
    comments: string[];
    createdAt?: Date;
    updatedAt?: Date;
}