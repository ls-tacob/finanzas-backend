import { IsString, IsEmail, IsNumber, IsNotEmpty, MinLength, IsOptional, MaxLength, IsPositive, Matches } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  cedula: string;

  @IsString()
  @IsNotEmpty()
  nombres: string;

  @IsString()
  @IsNotEmpty()
  apellidos: string;

  @IsOptional()
  @IsNumber()
  idRol: number;

  @IsEmail({}, { message: 'El formato del correo electrónico no es válido.' })
  @IsNotEmpty({ message: 'El correo es obligatorio.' })
  correo: string;

  @IsString()
  @MinLength(8)
  password: string;

  // Añadir después del campo password
  @IsOptional()
  @IsString()
  foto?: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9+]+$/, { message: 'El teléfono solo debe contener números y el símbolo +' })
  telefono: string; // <-- Aquí está el que faltaba

  @IsOptional()
  @IsNumber()
  edad?: number;

  @IsOptional()
  @IsString()
  direccion?: string;

  @IsOptional() // Permite que no venga en el JSON
  @IsString()
  profesion?: string;

  @IsOptional() // Permite que no venga en el JSON
  @MinLength(1)
  @IsString()
  estado?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  sueldoActual?: number;

  @IsOptional()
  @IsString()
  @Matches(/^[SN]$/, { message: 'dellog debe ser S o N' })
  @MinLength(1)
  dellog?: string;
}