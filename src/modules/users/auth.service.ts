import { Injectable } from "@nestjs/common";
import { UsersService } from "./users.service";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { CreateUserDto } from "./dto/create-user.dto";
import * as bcrypt from 'bcrypt'
import { UserLoginDto } from "./dto/user-login.dto";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { UnauthorisedError } from "../../common/errors/UnauthorisedError";
import { Role } from "./role.enum";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { ChangePasswordDto } from "./dto/password-change.dto";

@Injectable()
export class AuthService {
    constructor(
        private readonly userService: UsersService,
    ) { }

    async signUp(dto: CreateUserDto) {
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(dto.password, salt);

        return this.userService.create({
            ...dto,
            password: hashedPassword
        });
    }

    async signIn(dto: UserLoginDto) {
        const user = await this.verifyUser(dto.email, dto.password);
        const { password, ...safeUser } = user;
        return safeUser;
    }

    async signOut() { 
        
    }

    async verifyUser(email: string, password: string) {
        const userExist = await this.userService.findByEmail(email);
        if (!userExist) {
            throw new NotFoundError('user not found')
        }

        const verifiedPassword = await bcrypt.compare(password, userExist.password);
        if (!verifiedPassword) {
            throw new UnauthorisedError('Incorrect creditials, please try again')
        }

        return userExist;
    }

    async change(userId: string, data: ChangePasswordDto) {
        const user = await this.userService.findOne(userId);
        if (!user || !user.id) {
            throw new NotFoundError(`user with this ${userId} is not found`)
        }

        const verifyPassword = await bcrypt.compare(data.current, user.password);
        if (!verifyPassword) {
            throw new BadRequestError('invalid creditials')
        }

        const hash = await bcrypt.hash(data.new, 10);
        return this.userService.update(user.id, {
            ...user,
            password: hash
        })
    }
}