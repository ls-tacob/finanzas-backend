import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Budget } from './budget.entity';

@Entity('PRESUPUESTO_DETALLE')
export class BudgetDetail {
  @PrimaryGeneratedColumn({ name: 'ID_DETALLE' })
  id: number; // Mapea a ID_DETALLE

  @Column({ name: 'ID_PRESUPUESTO' })
  budgetId: number; // Mapea a ID_PRESUPUESTO (foreign key)

  @Column({ name: 'ID_CATEGORIA' })
  categoryId: number; // Mapea a ID_CATEGORIA

  @Column({ name: 'MONTO_ESTIMADO', type: 'decimal', precision: 10, scale: 2 })
  estimatedAmount: number; // Mapea a MONTO_ESTIMADO

  // Relación: Muchos detalles pertenecen a un presupuesto
  @ManyToOne(() => Budget, (budget) => budget.details)
  @JoinColumn({ name: 'ID_PRESUPUESTO' })
  budget: Budget;
}