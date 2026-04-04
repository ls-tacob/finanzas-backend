import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

// En lugar de '0.0.0.0', pon tu IP de red:
  // red cable Dntic
  //await app.listen(3000, '192.168.2.54');
  await app.listen(3000, '192.168.0.3');
  // red wifi Dntic
  //await app.listen(3000, '172.16.1.32');

// Y cambia el log para confirmar qué URL está levantando realmente
  const url = await app.getUrl();
  console.log(`Servidor escuchando en: ${url}`);
}
bootstrap();