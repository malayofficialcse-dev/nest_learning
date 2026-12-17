
import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

import { UserService } from './users.service.js';

@Controller()
export class UsersGrpcController {
  constructor(
    private readonly userService: UserService,
  ) {}

  // CREATE USER
  @GrpcMethod('UsersService', 'CreateUser')
  async createUser(data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) {
    return this.userService.create({
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      phone: data.phone || undefined,
    });
  }

  // GET USER BY ID
  @GrpcMethod('UsersService', 'GetUser')
  async getUser(data: { id: string }) {
    return this.userService.findOne(data.id);
  }

  // GET ALL USERS
  @GrpcMethod('UsersService', 'ListUsers')
  async listUsers() {
    const users = await this.userService.findAll();

    return { users };
  }

  @GrpcMethod('UserService','VlidateCredentials')
  async validateCredentials(data:{email:string;password:string}) {
    return this.userService.validateCredentials(data.email,data.password);
  }
}
