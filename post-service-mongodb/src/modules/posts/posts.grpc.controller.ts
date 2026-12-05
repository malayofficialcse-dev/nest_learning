
import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

import { PostsService } from './posts.service.js';

@Controller()
export class PostsGrpcController {

    constructor(
        private readonly postsService: PostsService,
    ) {}

    private formatPost(post: any) {
        return {
            id: post._id.toString(),
            title: post.title,
            content: post.content,
            authorId: post.authorId,
            tags: post.tags,
            published: post.published,
            createdAt: post.createdAt?.toISOString() || '',
            updatedAt: post.updatedAt?.toISOString() || '',
        };
    }

    // 1. Create Post
    @GrpcMethod('PostsService', 'CreatePost')
    async createPost(data: any) {

        const post = await this.postsService.createPost({
            title: data.title,
            content: data.content,
            authorId: data.authorId,
            tags: data.tags || [],
            published: data.published ?? false,
        });

        return this.formatPost(post);
    }

    // 2. Get Post
    @GrpcMethod('PostsService', 'GetPost')
    async getPost(data: any) {

        const post = await this.postsService.getPostById(data.id);

        return this.formatPost(post);
    }

    // 3. List Posts
    @GrpcMethod('PostsService', 'ListPosts')
    async listPosts(data: any) {

        const result = await this.postsService.getAllPosts(
            data.page || 1,
            Math.min(data.limit || 10, 100),
            data.filterPublished
                ? data.published
                : undefined,
        );

        return {
            posts: result.posts.map(post => this.formatPost(post)),
            total: result.total,
            page: result.page,
            limit: result.limit,
            totalPages: result.totalPages,
        };
    }

    // 4. Update Post
    @GrpcMethod('PostsService', 'UpdatePost')
    async updatePost(data: any) {

        const dto: any = {};

        if (data.title) dto.title = data.title;
        if (data.content) dto.content = data.content;

        if (data.tags) dto.tags = data.tags;

        if (data.updatePublished) {
            dto.published = data.published;
        }

        const post = await this.postsService.updatePost(
            data.id,
            dto,
        );

        return this.formatPost(post);
    }

    // 5. Delete Post
    @GrpcMethod('PostsService', 'DeletePost')
    async deletePost(data: any) {

        await this.postsService.deletePost(data.id);

        return {
            success: true,
            message: 'Post deleted successfully',
        };
    }

    // 6. Get Posts By Author
    @GrpcMethod('PostsService', 'GetPostsByAuthor')
    async getPostsByAuthor(data: any) {

        const posts = await this.postsService.getPostsByAuthor(
            data.authorId,
        );

        return {
            posts: posts.map(post => this.formatPost(post)),
        };
    }

    // 7. Publish Post
    @GrpcMethod('PostsService', 'PublishPost')
    async publishPost(data: any) {

        const post = await this.postsService.publishPost(data.id);

        return this.formatPost(post);
    }

    // 8. Unpublish Post
    @GrpcMethod('PostsService', 'UnpublishPost')
    async unpublishPost(data: any) {

        const post = await this.postsService.unpublishPost(data.id);

        return this.formatPost(post);
    }
}
