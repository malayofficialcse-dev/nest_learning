import { Module } from "@nestjs/common";
import { UserService } from "./users.service.js";
import { UsersController } from "./users.controller.js";
import { PrismaModule } from "../../prisma/prisma.module.js";
import { UsersGrpcController } from "./users.grpc.controller.js";
import { ClientsModule,Transport } from "@nestjs/microservices";

@Module({
  imports: [
    PrismaModule,
    ClientsModule.register([
      {
        name: 'EVENTS_CLIENT',
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'],
          queue: 'app_events',
          queueOptions: { durable: true },
        },
      },
    ]),
  ],
  controllers: [UsersController, UsersGrpcController],
  providers: [UserService],
})
export class UserModule {}