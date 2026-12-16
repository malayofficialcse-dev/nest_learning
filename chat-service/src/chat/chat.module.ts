import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  ChatMessage,
  ChatMessageSchema,
} from './chat-message.schema.js';
import { ChatGateway } from './chat.gateway.js';
import { ChatGrpcController } from './chat.grpc.controller.js';
import { ChatService } from './chat.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ChatMessage.name, schema: ChatMessageSchema },
    ]),
  ],
  controllers: [ChatGrpcController],
  providers: [ChatService, ChatGateway],
})
export class ChatModule {}