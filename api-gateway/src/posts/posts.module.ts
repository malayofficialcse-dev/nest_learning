import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

import { PostsClient } from './posts.client.js';
import { PostsResolver } from './posts.resolver.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'POSTS_PACKAGE',
        transport: Transport.GRPC,
        options: {
          package: 'posts',
          protoPath: join(
            process.cwd(),
            '../post-service-mongodb/src/proto/posts.proto',
          ),
          url: process.env.POSTS_GRPC_URL || 'localhost:50052',
          loader: {
            keepCase: false,
            longs: String,
            enums: String,
            defaults: true,
            oneofs: true,
          },
        },
      },
    ]),
  ],
  providers: [PostsClient, PostsResolver],
  exports: [PostsClient],
})
export class PostsModule {}