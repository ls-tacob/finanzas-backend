// src/category/category.service.ts
import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Category } from './entity/category.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  // Crear categoría
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    try {
      const category = this.categoryRepository.create(createCategoryDto);
      return await this.categoryRepository.save(category);
    } catch (error) {
      throw new InternalServerErrorException('Error al crear categoría');
    }
  }

  // Obtener todas las categorías activas
  async findAll(): Promise<Category[]> {
    try {
      return await this.categoryRepository.find({
        where: { status: 1 },
        order: { name: 'ASC' },
      });
    } catch (error) {
      throw new InternalServerErrorException('Error al obtener categorías');
    }
  }

  // Obtener todas las categorías (incluyendo inactivas)
  async findAllWithInactive(): Promise<Category[]> {
    try {
      return await this.categoryRepository.find({
        order: { name: 'ASC' },
      });
    } catch (error) {
      throw new InternalServerErrorException('Error al obtener categorías');
    }
  }

  // Obtener una categoría por ID
  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Categoría con ID ${id} no encontrada`);
    }
    return category;
  }

  // Actualizar categoría
  async update(id: number, updateCategoryDto: any): Promise<Category> {
    const category = await this.findOne(id);
    Object.assign(category, updateCategoryDto);
    return await this.categoryRepository.save(category);
  }

  // Eliminar categoría (soft delete - cambiar estado a 0)
  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);
    category.status = 0;
    await this.categoryRepository.save(category);
  }

  // Eliminar físicamente (solo admin)
  async hardDelete(id: number): Promise<void> {
    const result = await this.categoryRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Categoría con ID ${id} no encontrada`);
    }
  }
}