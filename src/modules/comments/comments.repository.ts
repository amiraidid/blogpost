import { User } from "../users/user.interface";
import { Comment } from "./comment.entity";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { UpdateCommentDto } from "./dto/update-comment.dto";

export interface ICommentsRepo {
    create(dto: CreateCommentDto, current: User): Promise<Comment>;
    findOne(id: string): Promise<Comment>;
    findAll(page: number, limit: number): Promise<{data: Comment[], page: number, limit: number, total: number}>;
    update(id: string, dto: UpdateCommentDto, current: User): Promise<Comment>;
    remove(id: string, current: User): Promise<{ message: string }>;
}

export const ICOMMENT_REPO = Symbol('ICOMMENT_REPO');