import { IsString, IsNumber, IsDateString, IsOptional, IsArray, ValidateNested, Min, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

// DTO para los detalles del presupuesto
export class BudgetDetailDto {
  @IsNumber()
  @IsPositive()
  categoryId: number; // ID de la categoría

  @IsNumber()
  @Min(0)
  estimatedAmount: number; // Monto estimado para esa categoría
}

// DTO principal para crear presupuesto
export class CreateBudgetDto {
  @IsString()
  name: string; // Nombre del presupuesto

  @IsDateString()
  startDate: string; // Fecha inicio (formato YYYY-MM-DD)

  @IsDateString()
  endDate: string; // Fecha fin

  @IsNumber()
  @Min(0)
  totalAmount: number; // Monto total

  @IsOptional() // Este campo es opcional
  @IsArray()
  @ValidateNested({ each: true }) // Valida cada elemento del array
  @Type(() => BudgetDetailDto) // Convierte a objeto BudgetDetailDto
  details?: BudgetDetailDto[]; // Detalles (opcional)
}