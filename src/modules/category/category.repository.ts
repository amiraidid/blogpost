import { User } from "../users/user.interface";
import { Category } from "./category.entity";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

export interface ICategoryRepo {
    create(dto: CreateCategoryDto): Promise<Category>;
    findOne(id: string): Promise<Category>;
    findAll(page: number, limit: number): Promise<{ data: Category[], page: number, limit: number, total: number }>;
    update(id: string, dto: UpdateCategoryDto): Promise<Category>;
    remove(categoryId: string): Promise<{ message: string }>;
}

export const ICATEGORY_REPO = Symbol("ICATEGORY_REPO")