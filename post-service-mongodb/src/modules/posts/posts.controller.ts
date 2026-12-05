
import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Patch,
    Body,
    Param,
    Query,
    ParseIntPipe,
    DefaultValuePipe,
} from '@nestjs/common';

import { PostsService } from './posts.service.js';
import { CreatePostDto } from './dto/create-post.dto.js'
import { UpdatePostDto } from './dto/update-post.dto.js';

@Controller('api/posts')
export class PostsController {

    constructor(
        private readonly postsService: PostsService,
    ) {}

    // Create
    @Post()
    createPost(@Body() dto: CreatePostDto) {
        return this.postsService.createPost(dto);
    }

    // Get All
    @Get()
    getAllPosts(
        @Query('page', new DefaultValuePipe(1), ParseIntPipe)
        page: number,

        @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
        limit: number,

        @Query('published')
        published?: string,
    ) {
        const isPublished =
            published === undefined
                ? undefined
                : published === 'true';

        return this.postsService.getAllPosts(
            page,
            Math.min(Math.max(limit, 1), 100),
            isPublished,
        );
    }

    // Search
    @Get('search')
    searchPosts(@Query('q') search: string) {
        return this.postsService.searchPosts(search || '');
    }

    // Posts By Author
    @Get('author/:authorId')
    getPostsByAuthor(@Param('authorId') authorId: string) {
        return this.postsService.getPostsByAuthor(authorId);
    }

    // Count Posts By Author
    @Get('author/:authorId/count')
    countPostsByAuthor(@Param('authorId') authorId: string) {
        return this.postsService.countPostsByAuthor(authorId);
    }

    // Get By ID
    @Get(':id')
    getPostById(@Param('id') id: string) {
        return this.postsService.getPostById(id);
    }

    // Update
    @Put(':id')
    updatePost(
        @Param('id') id: string,
        @Body() dto: UpdatePostDto,
    ) {
        return this.postsService.updatePost(id, dto);
    }

    // Publish
    @Patch(':id/publish')
    publishPost(@Param('id') id: string) {
        return this.postsService.publishPost(id);
    }

    // Unpublish
    @Patch(':id/unpublish')
    unpublishPost(@Param('id') id: string) {
        return this.postsService.unpublishPost(id);
    }

    // Delete
    @Delete(':id')
    deletePost(@Param('id') id: string) {
        return this.postsService.deletePost(id);
    }
}
