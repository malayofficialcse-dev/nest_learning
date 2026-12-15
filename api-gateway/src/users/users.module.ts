import { join } from "path";
import { Module } from "@nestjs/common";
import {ClientsModule,Transport} from '@nestjs/microservices';
import {UsersClient} from "./users.client.js";
import {UserResolver} from './users.resolver.js';

@Module({
    imports:[
        ClientsModule.register([
            {
                name:'USERS_PACKAGE',
                transport:Transport.GRPC,
                options:{
                    package:'users',
                    protoPath:join(
                        process.cwd(),
                        '../user-service-prisma/proto/users.proto',
                    ),
                    url:process.env.USERS_GRPC_URL || 'localhost:50051',
                    loader:{
                        keepCase:false,
                        defaults:true,
                        oneofs:true,
                    }
                }
            }
        ])
    ],
    providers:[UsersClient,UserResolver],
    exports : [UsersClient],
})

export class UsersModule{}