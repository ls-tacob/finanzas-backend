import { Entity, Column, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Budget } from './budget.entity';

@Entity('USUARIO_PRESUPUESTO')
export class UserBudget {
  @PrimaryColumn({ name: 'ID_USUARIO' })
  userId: number;

  @PrimaryColumn({ name: 'ID_PRESUPUESTO' })
  budgetId: number;

  @Column({
    name: 'FECHA_UNION',
    type: 'date',
    nullable: true,
    default: () => 'CURRENT_DATE'
  })
  joinDate: string;

  @Column({
    name: 'ROL_ACCESO',
    length: 20,
    default: 'ADMIN'
  })
  role: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'ID_USUARIO' })
  user: any;

  @ManyToOne(() => Budget)
  @JoinColumn({ name: 'ID_PRESUPUESTO' })
  budget: Budget;
}