export interface Reply {
    id?: string;
    userId: string;
    commentId: string;
    content: string;
    createdAt?: Date
}
