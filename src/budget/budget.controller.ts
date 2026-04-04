// src/budget/budget.controller.ts
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetController {  // ✅ Asegurar que está exportada
  constructor(private readonly budgetService: BudgetService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createBudgetDto: CreateBudgetDto, @Req() req) {
    const userId = req.user.id;
    const ip = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    return this.budgetService.create(createBudgetDto, userId, ip);
  }

  @Get()
  async findAllByUser(@Req() req) {
    const userId = req.user.id;
    return this.budgetService.findByUser(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;
    return this.budgetService.findOne(+id, userId);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateBudgetDto>,
    @Req() req
  ) {
    const userId = req.user.id;
    return this.budgetService.update(+id, userId, updateData);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;
    return this.budgetService.remove(+id, userId);
  }
}