import { Injectable } from "@nestjs/common";
import { UsersService } from "../users/users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import * as bcrypt from 'bcrypt'
import { UserLoginDto } from "./dto/user-login.dto";
import { NotFoundError } from "../../common/errors/NotFoundError";
import { UnauthorisedError } from "../../common/errors/UnauthorisedError";
import { Role } from "../users/role.enum";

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
        const {  password, ...safeUser } = user;
        return safeUser;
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
}