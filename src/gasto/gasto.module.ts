// src/gasto/gasto.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GastoService } from './gasto.service';
import { GastoController } from './gasto.controller';
import { Gasto } from './entities/gasto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Gasto])],
  controllers: [GastoController],
  providers: [GastoService],
  exports: [GastoService],
})
export class GastoModule {}