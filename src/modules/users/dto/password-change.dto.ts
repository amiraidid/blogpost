import { IsNotEmpty, IsString, IsStrongPassword } from "class-validator";

export class ChangePasswordDto {
    @IsString()
    @IsStrongPassword()
    @IsNotEmpty()
    current: string;

    @IsString()
    @IsStrongPassword()
    @IsNotEmpty()
    new: string;
}