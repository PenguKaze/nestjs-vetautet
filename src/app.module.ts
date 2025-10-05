import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GraphQLModule } from '@nestjs/graphql';
import { YogaDriver, YogaDriverConfig } from '@graphql-yoga/nestjs';
import { UserModule } from './user/user.module';
import { useResponseCache } from '@graphql-yoga/plugin-response-cache';
import { BadRequestException } from '@nestjs/common';
import { DbModule } from './db/db.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    GraphQLModule.forRoot<YogaDriverConfig>({
      driver: YogaDriver,
      autoSchemaFile: true,
      context: ({ req, res }) => ({ req, res }),
      plugins: [
        useResponseCache({
          session: () => null,
        })
      ],
    }),
    UserModule,
    DbModule,
    UploadModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
