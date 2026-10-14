import { IsArray, IsNotEmpty, IsString } from "class-validator";

export class CreateArticleDto {

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    content: string;

    @IsArray()
    tags: string[];

    @IsString()
    @IsNotEmpty() 
    categoryId: string;
}
