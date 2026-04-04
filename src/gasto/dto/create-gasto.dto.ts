// src/gasto/dto/create-gasto.dto.ts
import { IsNumber, IsString, IsOptional, IsDateString, Min, IsPositive } from 'class-validator';

export class CreateGastoDto {
  @IsNumber()
  @IsPositive()
  budgetId: number;

  @IsNumber()
  @IsPositive()
  categoryId: number;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  expenseDate: string;

  @IsOptional()
  @IsString()
  photoPath?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;
}