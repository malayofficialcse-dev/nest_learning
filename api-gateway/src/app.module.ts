import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module.js';
import { PostsModule } from './posts/posts.module.js';
import { join } from 'path';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ChatModule } from './chat/chat.module.js';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      graphiql: process.env.NODE_ENV !== 'production',
    }),
    UsersModule,
    PostsModule,
    ChatModule,
  ],
})
export class AppModule {}
