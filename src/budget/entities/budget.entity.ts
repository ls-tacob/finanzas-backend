import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { BudgetDetail } from './budget-detail.entity';

@Entity('PRESUPUESTO') // Nombre exacto de tu tabla en Oracle
export class Budget {
  @PrimaryGeneratedColumn({ name: 'ID_PRESUPUESTO' })
  id: number; // Mapea a ID_PRESUPUESTO (autogenerado)

  @Column({ name: 'NOMBRE_PRESUPUESTO', length: 100 })
  name: string; // Mapea a NOMBRE_PRESUPUESTO

  @Column({ name: 'FECHA_INICIO', type: 'date' })
  startDate: Date; // Mapea a FECHA_INICIO

  @Column({ name: 'FECHA_FIN', type: 'date' })
  endDate: Date; // Mapea a FECHA_FIN

  @Column({ name: 'MONTO_TOTAL', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalAmount: number; // Mapea a MONTO_TOTAL

  @Column({ name: 'ID_CREADOR' })
  creatorId: number; // Mapea a ID_CREADOR

  @Column({ name: 'IP', length: 45, nullable: true })
  ip: string; // Mapea a IP

  @Column({
    name: 'FECHA_REGISTRO',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP'
  })
  createdAt: Date; // Mapea a FECHA_REGISTRO

  // Relación: Un presupuesto tiene muchos detalles
  @OneToMany(() => BudgetDetail, (detail) => detail.budget, { cascade: true })
  details: BudgetDetail[];
}