import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { Budget } from './entities/budget.entity';
import { BudgetDetail } from './entities/budget-detail.entity';
import { UserBudget } from './entities/user-budget.entity';

@Injectable()
export class BudgetService {
  constructor(private dataSource: DataSource) {}

  async create(createBudgetDto: CreateBudgetDto, userId: number, ip: string) {
    if (!userId) {
      throw new BadRequestException('Usuario no identificado');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Validación de fechas
      const startDate = createBudgetDto.startDate;
      const endDate = createBudgetDto.endDate;
      const today = new Date().toISOString().split('T')[0];

      if (startDate > endDate) {
        throw new BadRequestException('La fecha de inicio no puede ser mayor a la fecha de fin');
      }

      if (startDate < today) {
        throw new BadRequestException('La fecha de inicio no puede ser en el pasado');
      }

      // Validar que el monto total sea positivo
      if (createBudgetDto.totalAmount <= 0) {
        throw new BadRequestException('El monto total debe ser mayor a cero');
      }

      // 1. Crear cabecera del presupuesto
      const budget = queryRunner.manager.create(Budget, {
        name: createBudgetDto.name,
        startDate: startDate,
        endDate: endDate,
        totalAmount: createBudgetDto.totalAmount,
        creatorId: userId,
        ip: ip,
      });

      const savedBudget = await queryRunner.manager.save(budget);

      // 2. Crear relación usuario-presupuesto (ADMIN)
      const userBudget = queryRunner.manager.create(UserBudget, {
        userId: userId,
        budgetId: savedBudget.id,
        role: 'ADMIN',
        joinDate: new Date().toISOString().split('T')[0],
      });
      await queryRunner.manager.save(userBudget);

      // 3. Crear detalles del presupuesto (si existen)
      if (createBudgetDto.details && createBudgetDto.details.length > 0) {
        // Validar que no haya categorías duplicadas
        const uniqueCategories = new Set(createBudgetDto.details.map(d => d.categoryId));
        if (uniqueCategories.size !== createBudgetDto.details.length) {
          throw new BadRequestException('No puedes tener categorías duplicadas en los detalles');
        }

        // Calcular suma de detalles
        const totalDetails = createBudgetDto.details.reduce(
          (sum, detail) => sum + detail.estimatedAmount,
          0
        );

        // Validar que la suma no exceda el monto total
        if (totalDetails > savedBudget.totalAmount) {
          throw new BadRequestException(
            `La suma de los detalles (${totalDetails.toFixed(2)}) excede el monto total (${savedBudget.totalAmount})`
          );
        }

        // Validar montos individuales positivos
        for (const detail of createBudgetDto.details) {
          if (detail.estimatedAmount <= 0) {
            throw new BadRequestException(`El monto estimado para la categoría ${detail.categoryId} debe ser mayor a cero`);
          }
        }

        // Crear los detalles
        const details = createBudgetDto.details.map(detail =>
          queryRunner.manager.create(BudgetDetail, {
            budgetId: savedBudget.id,
            categoryId: detail.categoryId,
            estimatedAmount: detail.estimatedAmount
          })
        );

        await queryRunner.manager.save(details);
      }

      await queryRunner.commitTransaction();

      // Retornar el presupuesto creado con sus detalles
      const createdBudget = await this.findOne(savedBudget.id, userId);

      return {
        success: true,
        message: 'Presupuesto creado con éxito',
        data: createdBudget
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error(`Error al crear presupuesto:`, error.message);

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new InternalServerErrorException(
        `Error al crear el presupuesto: ${error.message}`
      );

    } finally {
      await queryRunner.release();
    }
  }

  async findByUser(userId: number) {
    try {
      const budgets = await this.dataSource
        .getRepository(Budget)
        .createQueryBuilder('budget')
        .innerJoin(UserBudget, 'ub', 'ub.budgetId = budget.id')
        .where('ub.userId = :userId', { userId })
        .leftJoinAndSelect('budget.details', 'details')
        .orderBy('budget.createdAt', 'DESC')
        .getMany();

      return {
        success: true,
        data: budgets,
        count: budgets.length
      };
    } catch (error) {
      console.error('Error al obtener presupuestos:', error);
      throw new InternalServerErrorException('Error al obtener presupuestos');
    }
  }

  async findOne(id: number, userId: number) {
    try {
      // Verificar que el usuario tenga acceso al presupuesto
      const userBudget = await this.dataSource
        .getRepository(UserBudget)
        .findOne({
          where: { budgetId: id, userId: userId }
        });

      if (!userBudget) {
        throw new BadRequestException('No tienes acceso a este presupuesto');
      }

      // Obtener el presupuesto con sus detalles
      const budget = await this.dataSource
        .getRepository(Budget)
        .findOne({
          where: { id: id },
          relations: ['details']
        });

      if (!budget) {
        throw new NotFoundException('Presupuesto no encontrado');
      }

      // Calcular gastos si tienes la tabla de gastos (opcional)
      // const totalSpent = await this.calculateTotalSpent(id);
      // const remainingAmount = budget.totalAmount - totalSpent;

      return budget;
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error al obtener presupuesto:', error);
      throw new InternalServerErrorException('Error al obtener el presupuesto');
    }
  }

  async update(id: number, userId: number, updateData: Partial<CreateBudgetDto>) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar acceso
      const budget = await this.findOne(id, userId);

      // Solo ADMIN puede editar
      const userBudget = await queryRunner.manager.findOne(UserBudget, {
        where: { budgetId: id, userId: userId }
      });

      if (userBudget?.role !== 'ADMIN') {
        throw new BadRequestException('Solo el administrador puede editar el presupuesto');
      }

      // Actualizar campos
      if (updateData.name) budget.name = updateData.name;
      if (updateData.startDate) budget.startDate = updateData.startDate;
      if (updateData.endDate) budget.endDate = updateData.endDate;
      if (updateData.totalAmount) budget.totalAmount = updateData.totalAmount;

      await queryRunner.manager.save(budget);
      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'Presupuesto actualizado con éxito',
        data: budget
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number, userId: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verificar que sea ADMIN
      const userBudget = await queryRunner.manager.findOne(UserBudget, {
        where: { budgetId: id, userId: userId }
      });

      if (!userBudget) {
        throw new BadRequestException('No tienes acceso a este presupuesto');
      }

      if (userBudget.role !== 'ADMIN') {
        throw new BadRequestException('Solo el administrador puede eliminar el presupuesto');
      }

      // Eliminar en orden (primero detalles, luego relaciones, luego cabecera)
      await queryRunner.manager.delete(BudgetDetail, { budgetId: id });
      await queryRunner.manager.delete(UserBudget, { budgetId: id });
      await queryRunner.manager.delete(Budget, { id: id });

      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'Presupuesto eliminado con éxito'
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}