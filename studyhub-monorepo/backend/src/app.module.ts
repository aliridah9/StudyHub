import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ResourcesModule } from './resources/resources.module';
import { HierarchyModule } from './hierarchy/hierarchy.module';
import { QandaModule } from './qanda/qanda.module';
import { TutoringModule } from './tutoring/tutoring.module';
import { PayoutsModule } from './payouts/payouts.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI') || 
          'mongodb://studyhub:studyhub_secret@localhost:27017/studyhub?authSource=admin',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    ResourcesModule,
    HierarchyModule,
    QandaModule,
    TutoringModule,
    PayoutsModule,
  ],
})
export class AppModule {}

