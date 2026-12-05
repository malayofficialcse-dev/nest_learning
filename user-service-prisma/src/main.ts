import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:true,
      transform:true,
      forbidNonWhitelisted:true,
    }),
  );

  app.setGlobalPrefix('api')
  app.enableCors();
  
  await app.listen(5001);

  console.log('User Service running on http://localhost:5001');
}
await bootstrap();
