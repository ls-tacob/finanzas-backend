import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Budget } from './budget.entity';

@Entity('PRESUPUESTO_DETALLE')
export class BudgetDetail {
  @PrimaryGeneratedColumn({ name: 'ID_DETALLE' })
  id: number;

  @Column({ name: 'ID_PRESUPUESTO' })
  budgetId: number;

  @Column({ name: 'ID_CATEGORIA' })
  categoryId: number;

  @Column({
    name: 'MONTO_ESTIMADO',
    type: 'decimal',
    precision: 10,
    scale: 2
  })
  estimatedAmount: number;

  @ManyToOne(() => Budget, (budget) => budget.details)
  @JoinColumn({ name: 'ID_PRESUPUESTO' })
  budget: Budget;
}