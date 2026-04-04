import {
  Entity,
  Column,
  CreateDateColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserInfo } from './user-info.entity';

@Entity('USUARIO')
export class User {
  @PrimaryGeneratedColumn({ name: 'ID_USUARIO' }) // Nuevo ID Autoincremental
  id: number;

  @Column({ name: 'CEDULA', unique: true }) // Ya no es PK, ahora es Unique
  cedula: string;

  @Column({ name: 'NOMBRES' })
  nombres: string;

  @Column({ name: 'APELLIDOS' })
  apellidos: string;

  @Column({ name: 'ID_ROL' })
  idRol: number;

  @Column({ name: 'PASSWORD' })
  password: string;

  // Añadir este campo después de PASSWORD
  @Column({ name: 'FOTO', type: 'varchar2', length: 500, nullable: true })
  foto: string;

  @Column({ name: 'ESTADO', default: 'A' })
  estado: string;

  @Column({ name: 'DELLOG', default: 'N' })
  dellog: 'S' | 'N';

  @CreateDateColumn({ name: 'FECHA' })
  fecha: Date;

  @Column({ name: 'IP', nullable: true })
  ip: string;

  @OneToOne(() => UserInfo, (info) => info.usuario)
  info: UserInfo;
}