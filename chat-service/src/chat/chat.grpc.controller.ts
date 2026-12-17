import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

import { ChatService } from './chat.service.js';

@Controller()
export class ChatGrpcController {
  constructor(private readonly chatService: ChatService) {}

  @GrpcMethod('ChatService', 'GetMessages')
  async getMessages(data: { roomId: string; limit: number }) {
    return {
      messages: await this.chatService.getMessages(data.roomId, data.limit),
    };
  }
}