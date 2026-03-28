import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createBudgetDto: CreateBudgetDto, @Req() req) {
    // req.user ahora tiene:
    // { id, cedula, email, role, nombres, apellidos, idUsuario }
    const userId = req.user.idUsuario; // <--- Usamos el ID numérico de la base de datos
    const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    console.log('Usuario autenticado:', req.user.cedula, 'ID:', userId);

    return this.budgetService.create(createBudgetDto, userId, ip);
  }

  @Get()
  async findAllByUser(@Req() req) {
    const userId = req.user.idUsuario; // <--- ID numérico
    return this.budgetService.findByUser(userId);
  }

}