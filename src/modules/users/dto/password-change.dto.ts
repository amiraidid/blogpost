import { IsNotEmpty, IsString, IsStrongPassword } from "class-validator";

export class ChangePasswordDto {
    @IsString()
    @IsStrongPassword()
    @IsNotEmpty()
    previous: string;

    @IsString()
    @IsStrongPassword()
    @IsNotEmpty()
    new: string;
}