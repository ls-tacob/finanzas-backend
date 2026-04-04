// src/gasto/gasto.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { GastoService } from './gasto.service';
import { CreateGastoDto } from './dto/create-gasto.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('expenses')
@UseGuards(JwtAuthGuard)
export class GastoController {
  constructor(private readonly gastoService: GastoService) {}

  @Post()
  create(@Body() createGastoDto: CreateGastoDto, @Req() req) {
    const userId = req.user.id;
    return this.gastoService.create(createGastoDto, userId);
  }

  @Get('budget/:budgetId')
  findByBudget(@Param('budgetId') budgetId: string, @Req() req) {
    const userId = req.user.id;
    return this.gastoService.findByBudget(+budgetId, userId);
  }

  @Get('budget/:budgetId/category/:categoryId')
  findByCategory(
    @Param('budgetId') budgetId: string,
    @Param('categoryId') categoryId: string,
    @Req() req,
  ) {
    const userId = req.user.id;
    return this.gastoService.findByCategory(+budgetId, +categoryId, userId);
  }

  @Get('budget/:budgetId/summary')
  getSummary(@Param('budgetId') budgetId: string, @Req() req) {
    const userId = req.user.id;
    return this.gastoService.getBudgetSummary(+budgetId, userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;
    return this.gastoService.findOne(+id, userId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateGastoDto: Partial<CreateGastoDto>, @Req() req) {
    const userId = req.user.id;
    return this.gastoService.update(+id, updateGastoDto, userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req) {
    const userId = req.user.id;
    return this.gastoService.remove(+id, userId);
  }
}