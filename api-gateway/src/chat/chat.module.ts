import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

import { ChatClient } from './chat.client.js';
import { ChatResolver } from './chat.resolver.js';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'CHAT_PACKAGE',
        transport: Transport.GRPC,
        options: {
          package: 'chat',
          protoPath: join(
            process.cwd(),
            '../chat-service/src/proto/chat.proto',
          ),
          url: process.env.CHAT_GRPC_URL || 'localhost:50053',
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
  providers: [ChatClient, ChatResolver],
})
export class ChatModule {}
