import { Role } from "./role.enum";

export class User {
  public readonly id?: string;
  public readonly firstName: string;
  public readonly lastName: string;
  public readonly username: string;
  public readonly email: string;
  public readonly password: string;
  public readonly role: Role;
  public readonly sessionVersion?: number;
  public readonly createdAt?: Date;
  public readonly updatedAt?: Date;


  constructor(firstName: string, lastName: string, username: string, email: string, password: string) {
    this.firstName = firstName;
    this.lastName = lastName;
    this.username = username;
    this.email = email;
    this.password = password
  }
}