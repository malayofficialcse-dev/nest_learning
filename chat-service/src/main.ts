import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'node:path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'chat',
      protoPath: join(process.cwd(), 'src', 'proto', 'chat.proto'),
      url: `0.0.0.0:${process.env.GRPC_PORT ?? 50053}`,
      loader: {
        keepCase: false,
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true,
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(Number(process.env.PORT) || 5003);

  console.log('Chat Socket.IO endpoint: http://localhost:5003/chat');
  console.log(`Chat gRPC endpoint: localhost:${process.env.GRPC_PORT ?? 50053}`);
}

void bootstrap();
