import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  OneToOne,
} from 'typeorm';
import { UserInfo } from './user-info.entity';

@Entity('USUARIO') // Nombre exacto de tu tabla en Oracle
export class User {
  @PrimaryColumn({ name: 'CEDULA' })
  cedula: string;

  @Column({ name: 'NOMBRES' })
  nombres: string;

  @Column({ name: 'APELLIDOS' })
  apellidos: string;

  @Column({ name: 'ID_ROL' })
  idRol: number;

  @Column({ name: 'ESTADO', default: 'A' })
  estado: string;
  @Column({ name: 'PASSWORD' })
  password: string;
  // Campos de auditoría
  @Column({ name: 'DELLOG', nullable: true })
  dellog: string;

  @CreateDateColumn({ name: 'FECHA' })
  fecha: Date;

  @Column({ name: 'IP', nullable: true })
  ip: string;

  @OneToOne(() => UserInfo, (info) => info.usuario)
  info: UserInfo; //
}