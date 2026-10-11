import { PartialType } from '@nestjs/mapped-types';
import { CreateReplyDto } from './create-reply.dto';
import { IsOptional, IsString } from 'class-validator';

export class UpdateReplyDto {
    @IsString()
    @IsOptional()
    content: string;
}
