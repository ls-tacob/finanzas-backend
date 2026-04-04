// src/gasto/entities/gasto.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Budget } from '../../budget/entities/budget.entity';
import { Category } from '../../category/entity/category.entity';

@Entity('GASTO')
export class Gasto {
  @PrimaryGeneratedColumn({ name: 'ID_GASTO' })
  id: number;

  @Column({ name: 'ID_PRESUPUESTO' })
  budgetId: number;

  @Column({ name: 'ID_CATEGORIA' })
  categoryId: number;

  @Column({ name: 'ID_USUARIO' })
  userId: number;

  @Column({ name: 'MONTO', type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ name: 'DESCRIPCION', length: 200, nullable: true })
  description: string;

  @Column({ name: 'FECHA_GASTO', type: 'date' })
  expenseDate: string;

  @Column({ name: 'FOTO_PATH', length: 500, nullable: true })
  photoPath: string;

  @Column({ name: 'LATITUD', type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ name: 'LONGITUD', type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;

  @Column({ name: 'FECHA_REGISTRO', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'ESTADO', type: 'number', default: 1 })
  status: number;

  // Relaciones
  @ManyToOne(() => Budget)
  @JoinColumn({ name: 'ID_PRESUPUESTO' })
  budget: Budget;

  @ManyToOne(() => Category)
  @JoinColumn({ name: 'ID_CATEGORIA' })
  category: Category;
}