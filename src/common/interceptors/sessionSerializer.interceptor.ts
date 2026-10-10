import { PassportSerializer } from "@nestjs/passport";
import { UsersService } from "../../modules/users/users.service";
import { User } from "../../modules/users/user.interface";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(private readonly usersService: UsersService) {
    super()
  }

  serializeUser(user: User, done: (err: any, id: string) => void) {
    done(null, user.id!);
  }

  async deserializeUser(id: string, done: (err: any, user: User) => void) {
    const user = await this.usersService.findOne(id);
    done(null, user);
  }
}