import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { AuthService } from "../../modules/users/auth.service";
import { UnauthorisedError } from "../errors/UnauthorisedError";
import { Strategy } from "passport-local";

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
    constructor(private authService: AuthService) {
        super({
            usernameField: 'email',
            passwordField: 'password',
        })
    }

    validate(email: string, password: string) {
        return this.authService.signIn({ email, password });
    }
}