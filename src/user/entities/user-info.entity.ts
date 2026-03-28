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

  @Column({ name: 'ID_USUARIO' }) // FK apuntando al ID numérico
  idUsuario: number;

  @Column({ name: 'EDAD', nullable: true })
  edad: number;

  @Column({ name: 'CORREO', unique: true })
  correo: string;

  @Column({ name: 'TELEFONO', nullable: false }) // Añadimos el campo faltante
  telefono: string;

  @Column({ name: 'SUELDO_ACTUAL', type: 'number', precision: 10, scale: 2 })
  sueldoActual: number;

  @OneToOne(() => User, (user) => user.info)
  @JoinColumn({ name: 'ID_USUARIO' }) // La relación ahora es por ID_USUARIO
  usuario: User;

  @Column({ name: 'PROFESION', nullable: true }) // <--- Agregamos la profesión
  profesion: string;

  @Column({ name: 'IP', nullable: true }) // <--- ESTO FALTA EN TU ARCHIVO
  ip: string;
}