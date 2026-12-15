
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserEventController } from './user-events.controller.js';
import { Post, PostSchema } from './schemas/post.schema.js';

import { PostsController } from './posts.controller.js'
import { PostsGrpcController } from './posts.grpc.controller.js';
import { PostsService } from './posts.service.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            {
                name: Post.name,
                schema: PostSchema,
            },
        ]),
    ],

    controllers: [
        PostsController,
        PostsGrpcController,
        UserEventController
    ],

    providers: [
        PostsService,
    ],

    exports: [
        PostsService,
    ],
})
export class PostsModule {}
