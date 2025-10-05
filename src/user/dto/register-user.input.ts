import { Field, InputType } from "@nestjs/graphql"
import { IsString, IsNotEmpty, MinLength, MaxLength } from "class-validator"

@InputType({ description: 'Input data for user registration' })
export class RegisterUserInput {
    @Field(() => String, {
        description: 'Unique username for the account'
    })
    @IsString()
    @MinLength(3, { message: "account name must have 3 - 20 character" })
    @MaxLength(20, { message: "account name must have 3 - 20 character" })
    accountname: string

    @Field(() => String, {
        description: 'Password for the account'
    })
    @IsString()
    @MinLength(6, { message: "password must least 6 character" })
    password: string
}