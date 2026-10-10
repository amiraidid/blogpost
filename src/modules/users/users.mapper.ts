import { User } from "./user.interface";

export class UserMapper {
    static toResponse(user: User) {
        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            email: user.email,
            role: user.role,
        }
    }

    static toResponseArry(users: User[]) {
        return users.map((user) => this.toResponse(user));
    }

}