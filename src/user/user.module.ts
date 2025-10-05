import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserResolver } from './user.resolver';
import { DbModule } from '../db/db.module';

@Module({
  imports: [
    DbModule.register({
      path: 'user.json'
    })
  ],
  providers: [UserResolver, UserService],
})
export class UserModule { }
