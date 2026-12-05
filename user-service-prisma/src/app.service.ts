import { Injectable } from '@nestjs/common';
import { UserModule } from './users/users.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
