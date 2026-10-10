import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from '../../auth/dto/create-user.dto';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
    @IsString()
    @IsOptional()
    firstName!: string;

    @IsString()
    @IsOptional()
    lastName!: string;

    @IsString()
    @IsOptional()
    username!: string;

    @IsString()
    @IsOptional()
    @IsEmail()
    email!: string;
}
