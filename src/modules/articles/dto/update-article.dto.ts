import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpdateArticleDto {
    @IsString()
    @IsOptional()
    title: string;

    @IsString()
    @IsOptional()
    content: string;

    @IsArray()
    @IsOptional()
    tags: string[];

    @IsString()
    @IsOptional()
    filePublicId: string;

    @IsString()
    @IsOptional()
    authorId: string;

    @IsString()
    @IsOptional()
    categoryId: string;
}


// title: string;
//     content: string;
//     images: string[];
//     isPublished: boolean;
//     status: ArticleStatus;
//     authorId: string;
//     categoryId: string;
//     tags: string[];