import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface ChatMessageData {
  id: string;
  roomId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

interface ChatGrpcService {
  getMessages(data: {
    roomId: string;
    limit: number;
  }): Observable<{ messages: ChatMessageData[] }>;
}

@Injectable()
export class ChatClient implements OnModuleInit {
  private chatService!: ChatGrpcService;

  constructor(
    @Inject('CHAT_PACKAGE')
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit(): void {
    this.chatService =
      this.client.getService<ChatGrpcService>('ChatService');
  }

  async getMessages(roomId: string, limit: number) {
    const result = await firstValueFrom(
      this.chatService.getMessages({ roomId, limit }),
    );

    return result.messages;
  }
}
