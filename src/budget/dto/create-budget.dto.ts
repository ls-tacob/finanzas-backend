import { IsString, IsNumber, IsDateString, IsOptional, IsArray, ValidateNested, Min, IsPositive, Max } from 'class-validator';
import { Type } from 'class-transformer';

// DTO para los detalles del presupuesto
export class BudgetDetailDto {
  @IsNumber()
  @IsPositive()
  categoryId: number;

  @IsNumber()
  @Min(0.01)
  @Max(99999999.99)
  estimatedAmount: number;
}

// DTO principal para crear presupuesto
export class CreateBudgetDto {
  @IsString()
  name: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsNumber()
  @Min(0.01)
  @Max(999999999.99)
  totalAmount: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BudgetDetailDto)
  details?: BudgetDetailDto[];
}