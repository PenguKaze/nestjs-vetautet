import { Field, InputType } from "@nestjs/graphql";
import { IsString, IsNotEmpty, MinLength } from "class-validator";

@InputType()
export class LoginUserInput {
    @Field()
    @IsString()
    @IsNotEmpty({ message: 'Account name cannot be empty' })
    accountname: string

    @Field()
    @IsString()
    @IsNotEmpty({ message: 'Password cannot be empty' })
    password: string
}