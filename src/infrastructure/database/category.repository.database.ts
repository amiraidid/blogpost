import { Injectable } from "@nestjs/common";
import { ICategoryRepo } from "../../modules/category/category.repository";
import { Category } from "../../modules/category/category.entity";
import { CreateCategoryDto } from "../../modules/category/dto/create-category.dto";
import { UpdateCategoryDto } from "../../modules/category/dto/update-category.dto";
import { User } from "../../modules/users/user.interface";
import { PrismaService } from "../../prisma/prisma.service";
import { BadRequestError } from "../../common/errors/BadRequestError";
import { generateSlug } from "../../common/utils/generate-slug";
import { NotFoundError } from "../../common/errors/NotFoundError";

@Injectable()
export class CategoryRepositoryDatabase implements ICategoryRepo {

    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateCategoryDto): Promise<Category> {
        if (!dto.name) {
            throw new NotFoundError('Fill all the required fields');
        }

        const category = await this.prisma.category.findUnique({
            where: { name: dto.name }
        });

        if (category) {
            throw new BadRequestError(`Category with this name ${dto.name} is found`);
        }

        const createCategory = await this.prisma.category.create({
            data: { name: dto.name, slug: generateSlug(dto.name) }
        });
        if (!createCategory) {
            throw new BadRequestError(`Failed to create this category ${dto.name}`)
        }

        return createCategory
    }
    
    async findOne(id: string): Promise<Category> {
        if (!id) throw new NotFoundError('Fill all the required fields');
        const category = await this.prisma.category.findUnique({ where: { id } });
        if (!category || !category.id) {
            throw new NotFoundError('category not found');
        }

        return category
    }
    
    async findAll(page: number, limit: number): Promise<{ data: Category[]; page: number; limit: number; total: number; }> {
        const p = page <= 0 ? 1 : page;
        const l = limit <= 0 ? 10: limit;
        
        const [data, total] = await this.prisma.$transaction([
            this.prisma.category.findMany({
                take: l,
                skip: (p - 1) * l,
                orderBy: { createdAt: 'desc' }
            }),
            this.prisma.category.count()
        ]);

        return {
            data, 
            page: p,
            limit: l,
            total
        }
    }
    
    async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
        const category = await this.findOne(id);
        const updateCategory = await this.prisma.category.update({
            where: { id: category.id },
            data: {
                name: dto.name || category.name,
                slug: dto.slug || category.slug
            }
        });

        if (!updateCategory) {
            throw new BadRequestError(`Failed to update this category ${category.name}`)
        }

        return updateCategory;
    }
    
    async remove(categoryId: string): Promise<{ message: string; }> {
        const category = await this.findOne(categoryId);
        const deleteCategory = await this.prisma.category.delete({ where: { id: category.id } });
        if (!deleteCategory) {
            throw new BadRequestError(`Failed to delete this category ${category.id}`)
        }

        return { message: `Successfully removed this category ${categoryId}` }
    }
    
}