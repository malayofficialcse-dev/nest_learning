import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import * as bcrypt from 'bcrypt';
import { PrismaService } from "../../prisma/prisma.service.js";
import { Prisma } from "../../generated/prisma/client.js";
import { CreateUserDto } from "./dto/create-user.dto.js";

@Injectable()
export class UserService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateUserDto) {
        const hashedPassword = await bcrypt.hash(dto.password, 12);
        let user;
        try {
            user = await this.prisma.user.create({
                data: {
                    fullName: dto.fullName,
                    email: dto.email,
                    phone: dto.phone,
                    password: hashedPassword,
                },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException('A user with this email or phone number already exists');
            }
            throw error;
        }

        const { password, ...result } = user;
        return result;
    }

    async findAll() {
        const users = await this.prisma.user.findMany({
            orderBy: {
                createdAt: 'desc'
            },
        });

        return users.map(({ password, ...user }) => user);
    }

    async findOne(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const { password, ...result } = user;

        return result;
    }

    // UPDATE USER
    async update(id: string, data: any) {
        await this.findOne(id);

        const user = await this.prisma.user.update({
            where: { id },
            data,
        });

        const { password, ...result } = user;

        return result;
    }

    // DELETE USER
    async remove(id: string) {
        await this.findOne(id);

        await this.prisma.user.delete({
            where: { id },
        });

        return {
            message: 'User deleted successfully',
        };
    }
}