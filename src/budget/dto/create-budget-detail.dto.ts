import { IsNumber, IsPositive } from 'class-validator';

export class CreateBudgetDetailDto {
  @IsNumber()
  idCategoria: number;

  @IsNumber()
  @IsPositive()
  montoEstimado: number;
  estimatedAmount: number;
  categoryId: number;
}