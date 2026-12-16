import { Args, Int, Query, Resolver } from '@nestjs/graphql';

import { ChatMessageType } from './chat-message.type.js';
import { ChatClient } from './chat.client.js';

@Resolver(() => ChatMessageType)
export class ChatResolver {
  constructor(private readonly chatClient: ChatClient) {}

  @Query(() => [ChatMessageType])
  chatMessages(
    @Args('roomId') roomId: string,
    @Args('limit', { type: () => Int, defaultValue: 50 }) limit: number,
  ): Promise<ChatMessageType[]> {
    return this.chatClient.getMessages(roomId, limit);
  }
}
