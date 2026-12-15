import { Controller,Logger } from "@nestjs/common";
import { EventPattern,Payload } from "@nestjs/microservices";

@Controller() 
export class UserEventController {
    private readonly logger = new Logger(UserEventController.name);

    @EventPattern('user.deleted')
    handleUserDeleted(
        @Payload()event:{id:string},
    ) {
        this.logger.log(`Received user.deleted for ${event.id}`)
    }
}