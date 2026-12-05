
import { NestFactory } from '@nestjs/core';

import {
    MicroserviceOptions,
    Transport,
} from '@nestjs/microservices';

import { ValidationPipe } from '@nestjs/common';

import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

import { AppModule } from './app.module.js';

async function bootstrap() {

    const app = await NestFactory.create(AppModule);
    const appDirectory = dirname(fileURLToPath(import.meta.url));

    // Global validation
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
        }),
    );

    // REST API server
    const restPort = Number(process.env.PORT) || 5002;

    // gRPC server
    app.connectMicroservice<MicroserviceOptions>({
        transport: Transport.GRPC,

        options: {
            package: 'posts',

            protoPath: join(
                appDirectory,
                'proto/posts.proto',
            ),

            url: `0.0.0.0:${process.env.GRPC_PORT || 50052}`,

            loader: {
                keepCase: false,
                longs: String,
                enums: String,
                defaults: true,
                oneofs: true,
            },
        },
    });

    // Start gRPC
    await app.startAllMicroservices();

    // Start REST
    await app.listen(restPort);

    console.log(
        `Post Service REST running on port ${restPort}`,
    );

    console.log(
        `Post Service gRPC running on port ${process.env.GRPC_PORT || 50052}`,
    );
}

bootstrap();
