
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PostDocument = HydratedDocument<Post>;

@Schema({
    timestamps: true,
    collection: 'posts',
})
export class Post {

    @Prop({
        required: true,
        trim: true,
        maxlength: 200,
    })
    title: string;

    @Prop({
        required: true,
        trim: true,
    })
    content: string;

    @Prop({
        required: true,
        index: true,
    })
    authorId: string;

    @Prop({
        type: [String],
        default: [],
    })
    tags: string[];

    @Prop({
        default: false,
        index: true,
    })
    published: boolean;

}

export const PostSchema = SchemaFactory.createForClass(Post);

// Useful compound index for author-specific post queries
PostSchema.index({ authorId: 1, createdAt: -1 });
