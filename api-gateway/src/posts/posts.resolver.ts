import { Args, ID, Query, Resolver } from '@nestjs/graphql';

import { PostType } from '../graphql/post.type.js';
import { PostsClient } from './posts.client.js';

@Resolver(() => PostType)
export class PostsResolver {
  constructor(private readonly postsClient: PostsClient) {}

  @Query(() => [PostType])
  postsByAuthor(
    @Args('authorId', { type: () => ID }) authorId: string,
  ): Promise<PostType[]> {
    return this.postsClient.getPostsByAuthor(authorId);
  }
}
