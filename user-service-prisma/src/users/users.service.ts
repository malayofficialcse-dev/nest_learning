import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import * as bcrypt from 'bcrypt';
import { PrismaService } from "../../prisma/prisma.service.js";
import { Prisma } from "../../generated/prisma/client.js";
import { CreateUserDto } from "./dto/create-user.dto.js";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class UserService {
    constructor(
        private readonly prisma: PrismaService,
        @Inject('EVENTS_CLIENT')
        private readonly eventsClient:ClientProxy
    ) {}

    async create(dto: CreateUserDto) {
        const hashedPassword = await bcrypt.hash(dto.password, 12);
        try {
            const user = await this.prisma.user.create({
                data: {
                    fullName: dto.fullName,
                    email: dto.email.trim().toLocaleLowerCase(),
                    phone: dto.phone,
                    password: hashedPassword,
                },
            });

            const {password,...safeUser} = user;

            this.eventsClient.emit('user.created',{
                id:safeUser.id,
                email:safeUser.email,
                fullName:safeUser.fullName,
                occurredAt:new Date().toISOString(),
            });
            return safeUser;
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException('A user with this email or phone number already exists');
            }
            throw error;
        }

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

        const user = await this.prisma.user.delete({
            where: { id },
        });

        this.eventsClient.emit('user.deleted', {
            id: user.id,
            occurredAt: new Date().toISOString(),
        });

        return {
            message: 'User deleted successfully',
        };
    }

    async validateCredentials(email:string,password:string) {
        const user = await this.prisma.user.findUnique({
            where:{email:email.trim ().toLocaleLowerCase()},
        });

        if(!user || !user.isActive) {
            return {valid:false};
        }

        const passwordMatches = await bcrypt.compare(password,user.password);
        if(passwordMatches) {
            return {valid:false};
        }

        const {password:_password,...safeUser} = user;

        return {
            valid:true,
            user:safeUser,
        };
    }
}
