// src/gasto/gasto.service.ts
import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Gasto } from './entities/gasto.entity';
import { CreateGastoDto } from './dto/create-gasto.dto';

@Injectable()
export class GastoService {
  constructor(
    @InjectRepository(Gasto)
    private gastoRepository: Repository<Gasto>,
  ) {}

  // Crear gasto
  async create(createGastoDto: CreateGastoDto, userId: number): Promise<Gasto> {
    try {
      const gasto = this.gastoRepository.create({
        ...createGastoDto,
        userId: userId,
        status: 1,
      });
      return await this.gastoRepository.save(gasto);
    } catch (error) {
      throw new InternalServerErrorException('Error al crear gasto: ' + error.message);
    }
  }

  // Obtener gastos de un presupuesto
  async findByBudget(budgetId: number, userId: number): Promise<Gasto[]> {
    try {
      return await this.gastoRepository.find({
        where: { budgetId: budgetId, userId: userId, status: 1 },
        relations: ['category'],
        order: { expenseDate: 'DESC' },
      });
    } catch (error) {
      throw new InternalServerErrorException('Error al obtener gastos');
    }
  }

  // Obtener gastos por categoría
  async findByCategory(budgetId: number, categoryId: number, userId: number): Promise<Gasto[]> {
    try {
      return await this.gastoRepository.find({
        where: { budgetId, categoryId, userId, status: 1 },
        order: { expenseDate: 'DESC' },
      });
    } catch (error) {
      throw new InternalServerErrorException('Error al obtener gastos por categoría');
    }
  }

  // Obtener resumen del presupuesto (gastado vs presupuestado)
  async getBudgetSummary(budgetId: number, userId: number): Promise<any> {
    try {
      const gastos = await this.gastoRepository.find({
        where: { budgetId, userId, status: 1 },
      });

      const totalGastado = gastos.reduce((sum, g) => sum + g.amount, 0);
      const gastosPorCategoria = new Map();

      gastos.forEach(g => {
        const current = gastosPorCategoria.get(g.categoryId) || 0;
        gastosPorCategoria.set(g.categoryId, current + g.amount);
      });

      return {
        totalGastado,
        totalGastos: gastos.length,
        gastosPorCategoria: Object.fromEntries(gastosPorCategoria),
      };
    } catch (error) {
      throw new InternalServerErrorException('Error al obtener resumen');
    }
  }

  // Obtener un gasto específico
  async findOne(id: number, userId: number): Promise<Gasto> {
    const gasto = await this.gastoRepository.findOne({
      where: { id, userId, status: 1 },
      relations: ['category'],
    });
    if (!gasto) {
      throw new NotFoundException(`Gasto con ID ${id} no encontrado`);
    }
    return gasto;
  }

  // Actualizar gasto
  async update(id: number, updateGastoDto: any, userId: number): Promise<Gasto> {
    const gasto = await this.findOne(id, userId);
    Object.assign(gasto, updateGastoDto);
    return await this.gastoRepository.save(gasto);
  }

  // Eliminar gasto (soft delete)
  async remove(id: number, userId: number): Promise<void> {
    const gasto = await this.findOne(id, userId);
    gasto.status = 0;
    await this.gastoRepository.save(gasto);
  }
}