import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { Role } from "../role.enum";

export class RoleChangeDto {
    @IsString()
    @IsNotEmpty()
    userId: string;

    @IsEnum(Role)
    @IsNotEmpty()
    role: Role;
}