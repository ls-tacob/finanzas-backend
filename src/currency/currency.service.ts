import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import * as cache from 'memory-cache';

@Injectable()
export class CurrencyService {
  private readonly logger = new Logger(CurrencyService.name);
  private readonly CACHE_KEY = 'finance_data';
  private readonly CACHE_TTL = 60000;

  constructor(private readonly httpService: HttpService) {}

  async getFinanceSummary() {
    const cachedData = cache.get(this.CACHE_KEY);
    if (cachedData) {
      this.logger.log('-> [CACHÉ] Sirviendo desde memoria');
      return { ...cachedData, source: 'cache' };
    }

    this.logger.log('-> [API] Consulta externa en curso...');

    try {
      // Obtener tipo de cambio USD a COP
      const divisaRes = await firstValueFrom(
        this.httpService.get('https://economia.awesomeapi.com.br/json/last/USD-COP')
      );

      // ✅ Extraer el valor bid correctamente
      const usdToCop = divisaRes.data.USDCOP.bid;

      this.logger.log(`💰 USD a COP: ${usdToCop}`);

      // Obtener noticias
      const noticiasRes = await firstValueFrom(
        this.httpService.get('https://saurav.tech/NewsAPI/top-headlines/category/business/us.json')
      );

      const data = {
        radar_divisas: {
          usd_to_cop: parseFloat(usdToCop).toFixed(2)
        },
        noticias: noticiasRes.data.articles.slice(0, 5)
      };

      cache.put(this.CACHE_KEY, data, this.CACHE_TTL);
      return { ...data, source: 'api' };
    } catch (error) {
      this.logger.error('Error obteniendo datos financieros', error);
      throw new Error('Error en la fuente de datos');
    }
  }

  async getExchangeRates() {
    const data = await this.getFinanceSummary();
    return {
      usdToCop: data.radar_divisas.usd_to_cop,
      mensajeEstrategico: this.generateStrategicMessage(data.radar_divisas.usd_to_cop)
    };
  }

  private generateStrategicMessage(usdToCop: string): string {
    const rate = parseFloat(usdToCop);
    if (rate > 4200) {
      return '💰 El dólar está alto. Buen momento para exportar o ahorrar en USD.';
    } else if (rate < 3800) {
      return '🛍️ El dólar está bajo. Buen momento para importar o comprar productos del exterior.';
    } else {
      return '📊 Tipo de cambio estable. Mercado en equilibrio.';
    }
  }
}