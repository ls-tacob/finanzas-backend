import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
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

    console.log('Creando presupuesto para usuario ID:', userId);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const startDate = new Date(createBudgetDto.startDate);
      const endDate = new Date(createBudgetDto.endDate);

      if (startDate > endDate) {
        throw new BadRequestException('La fecha de inicio no puede ser mayor a la fecha de fin');
      }

      // 1. Crear cabecera
      const budget = queryRunner.manager.create(Budget, {
        name: createBudgetDto.name,
        startDate: startDate,
        endDate: endDate,
        totalAmount: createBudgetDto.totalAmount,
        creatorId: userId,
        ip: ip,
        createdAt: new Date(),
      });

      const savedBudget = await queryRunner.manager.save(budget);
      console.log(`✅ Presupuesto creado: ID ${savedBudget.id}`);

      // 2. Crear relación usuario-presupuesto
      const userBudget = queryRunner.manager.create(UserBudget, {
        userId: userId,
        budgetId: savedBudget.id,
        role: 'ADMIN',
        joinDate: new Date(),
      });
      await queryRunner.manager.save(userBudget);
      console.log(`✅ Relación usuario-presupuesto creada`);

      // 3. Crear detalles
      if (createBudgetDto.details && createBudgetDto.details.length > 0) {
        const totalDetails = createBudgetDto.details.reduce(
          (sum, detail) => sum + detail.estimatedAmount,
          0
        );

        if (totalDetails > savedBudget.totalAmount) {
          throw new BadRequestException(
            `La suma de los detalles (${totalDetails}) excede el monto total (${savedBudget.totalAmount})`
          );
        }

        const details = createBudgetDto.details.map(detail =>
          queryRunner.manager.create(BudgetDetail, {
            budgetId: savedBudget.id,
            categoryId: detail.categoryId,
            estimatedAmount: detail.estimatedAmount
          })
        );

        await queryRunner.manager.save(details);
        console.log(`✅ ${details.length} detalles creados`);
      }

      await queryRunner.commitTransaction();

      return {
        message: 'Presupuesto creado con éxito',
        id: savedBudget.id,
        budget: savedBudget
      };

    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error(`❌ Error: ${error.message}`);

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

      return budgets;
    } catch (error) {
      console.error('Error al obtener presupuestos:', error);
      throw new InternalServerErrorException('Error al obtener presupuestos');
    }
  }

  async findOne(id: number, userId: number) {
    try {
      const userBudget = await this.dataSource
        .getRepository(UserBudget)
        .findOne({
          where: { budgetId: id, userId: userId }
        });

      if (!userBudget) {
        throw new BadRequestException('No tienes acceso a este presupuesto');
      }

      const budget = await this.dataSource
        .getRepository(Budget)
        .findOne({
          where: { id: id },
          relations: ['details']
        });

      if (!budget) {
        throw new BadRequestException('Presupuesto no encontrado');
      }

      return budget;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error al obtener el presupuesto');
    }
  }
}