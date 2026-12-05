
import { NestFactory } from '@nestjs/core';

import {
  MicroserviceOptions,
  Transport,
} from '@nestjs/microservices';

import { ValidationPipe } from '@nestjs/common';

import { join } from 'path';
import { AppModule } from './app.module.js';

async function bootstrap() {

  // Create HTTP application
  const app = await NestFactory.create(AppModule);

  // Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // API prefix
  app.setGlobalPrefix('api');

  // Enable CORS
  app.enableCors();

  // Attach gRPC microservice
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,

    options: {
      package: 'users',

      protoPath: join(
        process.cwd(),
        'proto',
        'users.proto',
      ),

      url: '0.0.0.0:50051',

      loader: {
        keepCase: false,
        defaults: true,
        oneofs: true,
      },
    },
  });

  // Start gRPC server
  await app.startAllMicroservices();

  // Start HTTP server
  await app.listen(5001);

  console.log('REST API running on port 5001');
  console.log('gRPC server running on port 50051');
}

bootstrap();
