import { User } from "../users/user.interface";
import { CreateReplyDto } from "./dto/create-reply.dto";
import { UpdateReplyDto } from "./dto/update-reply.dto";
import { Reply } from "./replies.entity";

export interface IReplyRepo {
    create(dto: CreateReplyDto, current: User): Promise<Reply>;
    findOne(id: string): Promise<Reply>;
    update(id: string, dto: UpdateReplyDto, current: User): Promise<Reply>;
    remove(id: string, current: User): Promise<{ message: string }>;
}

export const IREPLY_REPO = Symbol('IREPLY_REPO');