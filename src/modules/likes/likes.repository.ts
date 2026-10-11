import { User } from "../users/user.interface";
import { CreateLikeDto } from "./dto/create-like.dto";
import { Like } from "./like.entity";

export interface ILikesRepo {
    like(dto: CreateLikeDto, current: User):Promise<Like>;
    remove(id: string, current: User):Promise<void>;
}

export const ILIKE_REPO = Symbol('ILIKE_REPO')