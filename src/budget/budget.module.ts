import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetController } from './budget.controller';
import { BudgetService } from './budget.service';
import { Budget } from './entities/budget.entity';
import { BudgetDetail } from './entities/budget-detail.entity';
import { UserBudget } from './entities/user-budget.entity';
import { AuthModule } from '../auth/auth.module'; // <--- IMPORTAR

@Module({
  imports: [
    TypeOrmModule.forFeature([Budget, BudgetDetail, UserBudget]),
    AuthModule, // <--- PARA PODER USAR JwtAuthGuard
  ],
  controllers: [BudgetController],
  providers: [BudgetService],
  exports: [BudgetService],
})
export class BudgetModule {}