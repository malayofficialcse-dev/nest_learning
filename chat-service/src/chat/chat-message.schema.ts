import {Prop,Schema,SchemaFactory} from '@nestjs/mongoose';

@Schema({timestamps:true,versionKey:false})
export class ChatMessage {
    @Prop({required:true,trim:true,index:true})
    roomId!:string;

    @Prop({required:true,trim:true})
    senderId!:string;

    @Prop({required:true,trim:true,maxlength:4000})
    text!:string;

    createdAt!:Date;
}

export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);
ChatMessageSchema.index({roomId:1,createdAt:1});