import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface UserData {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
}

interface UsersGrpcService {
  getUser(data: { id: string }): Observable<UserData>;
}

@Injectable()
export class UsersClient implements OnModuleInit {
  private usersService!: UsersGrpcService;

  constructor(
    @Inject('USERS_PACKAGE')
    private readonly client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.usersService =
      this.client.getService<UsersGrpcService>('UsersService');
  }

  getUser(id: string) {
    return firstValueFrom(this.usersService.getUser({ id }));
  }
}
