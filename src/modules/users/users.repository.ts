import { User } from "./user.entity";
import { UserType } from "./users.type";

export interface IUserRepository {
    create(user: User): Promise<User>;
    update(id: string, user: User): Promise<User>;
    findOne(id: string): Promise<User>;
    findByEmail(email: string): Promise<User>;
    findAll(page: number, limit: number): Promise<{data: UserType[], page:  number, limit: number, total: number }>;
    remove(id: string): Promise<{ message: string }>;
    // changePassword(userId: string, data: { current: string , new: string }): Promise<{ message: string }>
}

export const IUSER_REPO = Symbol('IUSER_REPO');