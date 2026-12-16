import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import type { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service.js';
import { JoinRoomDto, SendMessageDto } from './chat.dto.js';

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:5173'],
  },
})
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }),
)
export class ChatGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  private server!: Server;

  constructor(private readonly chatService: ChatService) {}

  handleConnection(client: Socket): void {
    console.log(`Chat client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    console.log(`Chat client disconnected: ${client.id}`);
  }

  @SubscribeMessage('room.join')
  async joinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: JoinRoomDto,
  ): Promise<void> {
    await client.join(data.roomId);
    client.emit('room.joined', { roomId: data.roomId });
  }

  @SubscribeMessage('chat.send')
  async sendMessage(
    @MessageBody() data: SendMessageDto,
  ): Promise<void> {
    const message = await this.chatService.createMessage(data);
    this.server.to(data.roomId).emit('message.new', message);
  }
}