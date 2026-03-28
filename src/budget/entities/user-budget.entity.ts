import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../user/entities/user.entity'; // Ajusta la ruta según tu proyecto
import { Budget } from './budget.entity';

@Entity('USUARIO_PRESUPUESTO')
export class UserBudget {
  @PrimaryColumn({ name: 'ID_USUARIO' })
  userId: number; // Mapea a ID_USUARIO (primary key compuesta)

  @PrimaryColumn({ name: 'ID_PRESUPUESTO' })
  budgetId: number; // Mapea a ID_PRESUPUESTO (primary key compuesta)

  @Column({ name: 'FECHA_UNION', type: 'date', nullable: true })
  joinDate: Date; // Mapea a FECHA_UNION

  @Column({ name: 'ROL_ACCESO', length: 20, default: 'ADMIN' })
  role: string; // Mapea a ROL_ACCESO

  // Relación con Usuario
  @ManyToOne(() => User)
  @JoinColumn({ name: 'ID_USUARIO' })
  user: User;

  // Relación con Presupuesto
  @ManyToOne(() => Budget)
  @JoinColumn({ name: 'ID_PRESUPUESTO' })
  budget: Budget;
}