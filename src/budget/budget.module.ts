// src/budget/budget.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetController } from './budget.controller';  // ✅ Debe existir
import { BudgetService } from './budget.service';
import { Budget } from './entities/budget.entity';
import { BudgetDetail } from './entities/budget-detail.entity';
import { UserBudget } from './entities/user-budget.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Budget, BudgetDetail, UserBudget]),
  ],
  controllers: [BudgetController],  // ✅ Registrado aquí
  providers: [BudgetService],
  exports: [BudgetService],
})
export class BudgetModule {}