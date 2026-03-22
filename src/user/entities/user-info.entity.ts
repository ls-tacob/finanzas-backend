import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('USUARIO_INFO')
export class UserInfo {
  @PrimaryGeneratedColumn({ name: 'ID_INFO' })
  idInfo: number;

  @Column({ name: 'CEDULA' })
  cedula: string;

  @Column({ name: 'EDAD', nullable: true })
  edad: number;

  @Column({ name: 'CORREO', unique: true })
  correo: string;

  @Column({ name: 'SUELDO_ACTUAL', type: 'number', precision: 10, scale: 2 })
  sueldoActual: number;

  @OneToOne(() => User, (user) => user.info) // Apunta a la propiedad 'info' en User
  @JoinColumn({ name: 'CEDULA', referencedColumnName: 'cedula' })
  usuario: User;
}