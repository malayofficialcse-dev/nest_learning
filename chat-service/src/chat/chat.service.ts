import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ChatMessage } from "./chat-message.schema.js";

export interface ChatMessageResult {
    id: string;
    roomId: string;
    senderId: string;
    text: string;
    createdAt: string;
}

@Injectable()
export class ChatService {
    constructor(
        @InjectModel(ChatMessage.name)
        private readonly messages: Model<ChatMessage>
    ) { }

    async createMessage(input: {
        roomId: string;
        senderId: string;
        text: string;
    }): Promise<ChatMessageResult> {
        const message = await this.messages.create({
            roomId: input.roomId.trim(),
            senderId: input.senderId.trim(),
            text: input.text.trim(),
        });

        return {
            id: message._id.toString(),
            roomId: message.roomId,
            senderId: message.senderId,
            text: message.text,
            createdAt: message.createdAt.toISOString(),
        };
    }

    async getMessages(roomId: string, requestedLimit = 50): Promise<ChatMessageResult[]> {
        if (!roomId?.trim()) {
            throw new BadRequestException("RoomId is required");
        }

        const limit = requestedLimit > 0 ? Math.min(requestedLimit, 100) : 50;

        const messages = await this.messages
            .find({ roomId: roomId.trim() })
            .sort({ createdAt: -1 })
            .limit(limit)
            .exec();
        return messages.reverse().map((message) => ({
            id: message._id.toString(),
            roomId: message.roomId,
            senderId: message.senderId,
            text: message.text,
            createdAt: message.createdAt.toISOString(),
        }))
    }

}