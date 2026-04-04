import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetModule } from './budget/budget.module';
import { BudgetService } from './budget/budget.service';
import { CurrencyService } from './currency/currency.service';
import { CurrencyModule } from './currency/currency.module';
import { CategoryModule } from './category/category.module';
import { GastoModule } from './gasto/gasto.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    // 1. Cargamos el archivo .env
    ConfigModule.forRoot({ isGlobal: true }),

    // 2. Conexión asíncrona que espera a que carguen las variables
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'oracle',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASS'),
        serviceName: configService.get<string>('DB_SERVICE'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false, // Seguimos con false por seguridad
      }),
    }),

    BudgetModule,

    CurrencyModule,

    CategoryModule,

    GastoModule,
  ],
  providers: [BudgetService, CurrencyService],
})
export class AppModule {}