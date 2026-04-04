import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { CurrencyService } from './currency.service';

@Controller('currency')
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  @Get('summary')
  async getFinanceSummary() {
    try {
      return await this.currencyService.getFinanceSummary();
    } catch (error) {
      throw new HttpException(
        'Error obteniendo datos financieros',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('exchange-rates')
  async getExchangeRates() {
    try {
      return await this.currencyService.getExchangeRates();
    } catch (error) {
      throw new HttpException(
        'Error obteniendo tipo de cambio',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}