import { Args,ID,Query,Resolver } from "@nestjs/graphql";
import { UserType } from "../graphql/user.type.js";
import { UsersClient } from "./users.client.js";

@Resolver(() => UserType)
export class UserResolver {
    constructor(private readonly usersClient:UsersClient){}

    @Query(() => UserType) 
    user(@Args('id',{type:() => ID}) id:string): Promise<UserType> {
        return this.usersClient.getUser(id);
    }
}
