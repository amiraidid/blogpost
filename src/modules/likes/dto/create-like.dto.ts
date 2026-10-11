import { IsOptional, IsString } from "class-validator";

export class CreateLikeDto {
    @IsString()
    @IsOptional()
    articleId?: string;

    @IsString()
    @IsOptional()
    commentId?: string;

    @IsString()
    @IsOptional()
    replyId?: string;
}
