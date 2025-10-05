import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { RegisterUserInput } from './dto/register-user.input';
import { User } from './entities/user.entity';
import { DbService } from '../db/db.service';
import { LoginUserInput } from './dto/login-user.input';

@Injectable()
export class UserService {

  @Inject(DbService)
  dbService: DbService

  async register(registerUserInput: RegisterUserInput) {
    const users: User[] = await this.dbService.read();

    const userExist = users.find(user => user.accountname === registerUserInput.accountname)
    if (userExist) {
      throw new BadRequestException(`User ${registerUserInput.accountname} already`)
    }

    const user = new User();
    user.id = Math.floor(Math.random() * 10000)
    user.accountname = registerUserInput.accountname;
    user.password = registerUserInput.password

    users.push(user)
    //save 
    await this.dbService.write(users)
    return user
  }

  async login(loginUserInput: LoginUserInput) {
    const users: User[] = await this.dbService.read();

    const userExist = users.find(user => user.accountname === loginUserInput.accountname)
    if (!userExist) {
      throw new BadRequestException(`Login failed!`);
    }

    if (userExist.password !== loginUserInput.password) {
      throw new BadRequestException(`Login Failed!`)
    }

    return userExist
  }


  create(createUserInput: CreateUserInput) {
    return 'This action adds a new user';
  }

  findAll() {
    return `This action returns all user`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserInput: UpdateUserInput) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
