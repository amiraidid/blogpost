import { IsArray, IsNotEmpty, IsString } from "class-validator";

export class CreateArticleDto {

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    content: string;

    // @IsNotEmpty()
    // images: any;

    // @IsArray()
    // @IsNotEmpty()
    // tags: string[];

    // @IsString()
    // @IsNotEmpty()
    // authorId: string;

    @IsString()
    @IsNotEmpty() 
    categoryId: string;
}
