import { Field,ID,ObjectType } from "@nestjs/graphql";

@ObjectType()
export class UserType{
    @Field(() => ID)
    id:string;

    @Field()
    fullName:string;

    @Field()
    email:string;

    @Field({nullable:true})
    phone?:string;
}