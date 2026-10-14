import { Role } from "./role.enum";

export interface User {
  id?: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  profile?: string;
  role: Role;
  createdAt?: Date;
  updatedAt?: Date;
}