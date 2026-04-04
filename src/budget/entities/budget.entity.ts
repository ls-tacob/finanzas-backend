import { Entity, Column, PrimaryGeneratedColumn, OneToMany, CreateDateColumn } from 'typeorm';
import { BudgetDetail } from './budget-detail.entity';

@Entity('PRESUPUESTO')
export class Budget {
  @PrimaryGeneratedColumn({ name: 'ID_PRESUPUESTO' })
  id: number;

  @Column({ name: 'NOMBRE_PRESUPUESTO', length: 100 })
  name: string;

  @Column({ name: 'FECHA_INICIO', type: 'date' })
  startDate: string;

  @Column({ name: 'FECHA_FIN', type: 'date' })
  endDate: string;

  @Column({
    name: 'MONTO_TOTAL',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0
  })
  totalAmount: number;

  @Column({ name: 'ID_CREADOR' })
  creatorId: number;

  @Column({ name: 'IP', length: 45, nullable: true })
  ip: string;

  @CreateDateColumn({
    name: 'FECHA_REGISTRO',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP'
  })
  createdAt: Date;

  @OneToMany(() => BudgetDetail, (detail) => detail.budget, {
    cascade: true,
    eager: false
  })
  details: BudgetDetail[];
}