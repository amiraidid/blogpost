import { IsNotEmpty, IsString } from "class-validator";
import { ArticleStatus } from "../articles.enum";

export class ChangeArticleStatusDto {
    @IsString()
    @IsNotEmpty()
    articleId: string;

    @IsNotEmpty()
    status: ArticleStatus;
}