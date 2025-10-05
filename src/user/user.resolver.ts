import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { RegisterUserInput } from './dto/register-user.input';
import { BadRequestException, UploadedFile, UseFilters, UseInterceptors } from '@nestjs/common';
import { GraphQLValidationExceptionFilter } from '../common/filters/graphql-validation-exception.filter';
import { LoginUserInput } from './dto/login-user.input';
import { fileURLToPath } from 'url';
import { FileInterceptor } from '@nestjs/platform-express';
import { storage } from '../upload/oos';
import path from 'path';

@UseFilters(GraphQLValidationExceptionFilter)
@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) { }


  @Mutation(() => User, { description: 'Register a new user account' })
  register(
    @Args('registerUserInput', { description: 'User registration data' })
    registerUserInput: RegisterUserInput
  ) {
    console.log('register user:', registerUserInput);

    // Gọi UserService để xử lý logic
    return this.userService.register(registerUserInput);
  }

  @Mutation(() => User, { description: 'Login' })
  login(
    @Args('loginUserInput') loginUserInput: LoginUserInput
  ) {
    return this.userService.login(loginUserInput)
  }

  @Mutation(() => String, { description: 'Update Avatar' })
  @UseInterceptors(FileInterceptor('file', {
    dest: 'uploads/avatar',
    storage: storage,
    limits: {
      fieldSize: 1024 * 3
    },
    fileFilter(req, file, cb) {
      const extName = path.extname(file.originalname)
      if (['.jpg', '.png', '.gif'].includes(extName)) {
        cb(null, true)
      } else {
        cb(new BadRequestException("Upload file Error!"), false)
      }
    }
  }))
  uploadFile(
    @UploadedFile() file: Express.Multer.File
  ) {
    console.log(file.path)
    return file.path
  }

  @Mutation(() => User)
  createUser(@Args('createUserInput') createUserInput: CreateUserInput) {
    return this.userService.create(createUserInput);
  }

  @Query(() => [User], { name: 'user' })
  findAll() {
    return this.userService.findAll();
  }

  @Query(() => User, { name: 'user' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.userService.findOne(id);
  }

  @Mutation(() => User)
  updateUser(@Args('updateUserInput') updateUserInput: UpdateUserInput) {
    return this.userService.update(updateUserInput.id, updateUserInput);
  }

  @Mutation(() => User)
  removeUser(@Args('id', { type: () => Int }) id: number) {
    return this.userService.remove(id);
  }
}
