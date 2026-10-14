import { RoleChangeDto } from "./dto/role-change.dto";
import { Role } from "./role.enum";
import { User } from "./user.interface";

export interface IUserRepository {
    create(user: User, fil?: Express.Multer.File): Promise<User>;
    update(id: string, user: User): Promise<User>;
    findOne(id: string): Promise<User>;
    findByEmail(email: string, current?: User): Promise<User>;
    findAll(page: number, limit: number): Promise<{data: User[], page:  number, limit: number, total: number }>;
    remove(id: string, current?: User): Promise<{ message: string }>;
    changePassword(data: { userId: string, previous_password: string, confirm_previous: string, new_password: string }, current?: User): Promise<{ message: string }>
    changeRole(data: RoleChangeDto, current?: User): Promise<{ message: string}>
    changeProfile(userId: string, current: User, file: Express.Multer.File): Promise<{ message: string }>
}

export const IUSER_REPO = Symbol('IUSER_REPO');