export interface Comment {
    id?: string;
    content: string;
    likes: number;
    postId: string;
    userId: string;
    createdAt?: Date;
    updatedAt?: Date;
}
