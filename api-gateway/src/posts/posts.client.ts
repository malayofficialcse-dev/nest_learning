import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface PostData {
  id: string;
  title: string;
  content: string;
  authorId: string;
  tags: string[];
  published: boolean;
}

interface PostsGrpcService {
  getPostsByAuthor(data: {
    authorId: string;
  }): Observable<{ posts: PostData[] }>;
}

@Injectable()
export class PostsClient implements OnModuleInit {
  private postsService: PostsGrpcService;

  constructor(
    @Inject('POSTS_PACKAGE')
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.postsService =
      this.client.getService<PostsGrpcService>('PostsService');
  }

  async getPostsByAuthor(authorId: string) {
    const result = await firstValueFrom(
      this.postsService.getPostsByAuthor({ authorId }),
    );

    return result.posts;
  }
}
