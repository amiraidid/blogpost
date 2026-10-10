import { IsNotEmpty, IsString, IsStrongPassword } from "class-validator";

export class ChangePasswordDto {

    @IsString()
    @IsNotEmpty()
    userId: string;

    @IsString()
    @IsStrongPassword()
    @IsNotEmpty()
    previous_password: string;

    @IsString()
    @IsStrongPassword()
    @IsNotEmpty()
    confirm_previous: string;

    @IsString()
    @IsStrongPassword()
    @IsNotEmpty()
    new_password: string;
}