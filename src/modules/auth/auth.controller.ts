import { Body, Controller, HttpCode, Post, Req, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LocalAuthGuard } from "../../common/guards/passport.guard";
import { UserLoginDto } from "./dto/user-login.dto";
import { CreateUserDto } from "./dto/create-user.dto";
import type { Request } from "express";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { UserMapper } from "../users/users.mapper";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('create')
    @HttpCode(201)
    async create(@Body() dto: CreateUserDto) {
        const res = await this.authService.signUp(dto);
        return UserMapper.toResponse(res)
    }

    @Post('login')
    @HttpCode(200)
    @UseGuards(LocalAuthGuard)
    login(@Body() dto: UserLoginDto) {
        return this.authService.signIn(dto)
    }

    @Post('logout')
    @HttpCode(200)
    async logout(@Req() request: Request) {
        if (!request.isAuthenticated()) {
            throw new BadRequestError('first make login');
        }

        await new Promise<void>((resolve, reject) => {
            request.logOut((err) => {
                if (err) {
                    reject(err);
                    return;
                }
                resolve();
            });
        });

        return { message: 'logged out' };
    }
}
