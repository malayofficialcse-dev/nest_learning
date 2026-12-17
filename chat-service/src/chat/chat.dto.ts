import { IsString, MaxLength, MinLength } from 'class-validator';

export class JoinRoomDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  roomId!: string;
}

export class SendMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  roomId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  senderId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  text!: string;
}