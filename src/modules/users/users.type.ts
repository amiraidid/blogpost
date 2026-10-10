import { User } from "./user.interface";

export type UserType = Omit<User, 'password'>;