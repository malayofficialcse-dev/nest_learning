import { Module } from "@nestjs/common";
import { UserService } from "./users.service.js";
import { UsersController } from "./users.controller.js";
import { PrismaModule } from "../../prisma/prisma.module.js";
import { UsersGrpcController } from "./users.grpc.controller.js";
@Module({
    imports:[PrismaModule],
    controllers:[
        UsersController,
        UsersGrpcController
    ],
    providers:[
        UserService
    ],
})

export class UserModule{};