
import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Post, PostDocument} from "./schemas/post.schema.js";
import { CreatePostDto } from './dto/create-post.dto.js'
import { UpdatePostDto } from './dto/update-post.dto.js';
import { from } from 'rxjs';

@Injectable()
export class PostsService {

    constructor(
        @InjectModel(Post.name)
        private readonly postModel: Model<PostDocument>,
    ) {}

    // 1. Create Post
    async createPost(dto: CreatePostDto) {
        const post = new this.postModel(dto);
        return await post.save();
    }

    // 2. Get All Posts with Pagination
    async getAllPosts(page = 1, limit = 10, published?: boolean) {

        const skip = (page - 1) * limit;

        const filter: any = {};

        if (published !== undefined) {
            filter.published = published;
        }

        const [posts, total] = await Promise.all([
            this.postModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .exec(),

            this.postModel.countDocuments(filter),
        ]);

        return {
            posts,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    // 3. Get Post By ID
    async getPostById(id: string) {

        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid Post ID');
        }

        const post = await this.postModel.findById(id);

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    // 4. Update Post
    async updatePost(id: string, dto: UpdatePostDto) {

        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid Post ID');
        }

        const post = await this.postModel.findByIdAndUpdate(
            id,
            { $set: dto },
            { new: true, runValidators: true },
        );

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    // 5. Delete Post
    async deletePost(id: string) {

        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid Post ID');
        }

        const post = await this.postModel.findByIdAndDelete(id);

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return {
            message: 'Post deleted successfully',
            id,
        };
    }

    // 6. Get Posts By Author
    async getPostsByAuthor(authorId: string) {

        return await this.postModel
            .find({ authorId })
            .sort({ createdAt: -1 })
            .exec();
    }

    // 7. Publish Post
    async publishPost(id: string) {

        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid Post ID');
        }

        const post = await this.postModel.findByIdAndUpdate(
            id,
            { $set: { published: true } },
            { new: true },
        );

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    // 8. Unpublish Post
    async unpublishPost(id: string) {

        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid Post ID');
        }

        const post = await this.postModel.findByIdAndUpdate(
            id,
            { $set: { published: false } },
            { new: true },
        );

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    // 9. Search Posts
    async searchPosts(search: string) {

        return await this.postModel.find({
            title: {
                $regex: search,
                $options: 'i',
            },
        }).exec();
    }

    // 10. Count Posts By Author
    async countPostsByAuthor(authorId: string) {

        const count = await this.postModel.countDocuments({
            authorId,
        });

        return {
            authorId,
            totalPosts: count,
        };
    }
}
