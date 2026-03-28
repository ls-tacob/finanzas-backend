import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

// En lugar de '0.0.0.0', pon tu IP de red:
  await app.listen(3000, '192.168.0.186');

// Y cambia el log para confirmar qué URL está levantando realmente
  const url = await app.getUrl();
  console.log(`Servidor escuchando en: ${url}`);
}
bootstrap();