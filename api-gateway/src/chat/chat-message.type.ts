import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ChatMessageType {
  @Field(() => ID)
  id!: string;

  @Field()
  roomId!: string;

  @Field()
  senderId!: string;

  @Field()
  text!: string;

  @Field()
  createdAt!: string;
}
