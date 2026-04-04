// src/category/entities/category.entity.ts
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('CATEGORIA')
export class Category {
  @PrimaryGeneratedColumn({ name: 'ID_CATEGORIA' })
  id: number;

  @Column({ name: 'NOMBRE', length: 50 })
  name: string;

  @Column({ name: 'DESCRIPCION', length: 200, nullable: true })
  description: string;

  @Column({ name: 'ICONO', length: 50, nullable: true })
  icon: string;

  @Column({ name: 'COLOR', length: 7, nullable: true })
  color: string;

  @Column({ name: 'ESTADO', type: 'number', default: 1 })
  status: number; // 1 = Activo, 0 = Inactivo
}