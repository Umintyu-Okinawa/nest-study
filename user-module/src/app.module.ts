import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { getDatabaseConfig } from './config/database.config';
import { UsersModule } from './user/UsersModule';
import { ProductsModuleModule } from './products-module/products-module.module';
import { AuthModule } from './auth/auth.module';
import { AuthModuleController } from './auth-module/auth-module.controller';
import { AuthModuleService } from './auth-module/auth-module.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(getDatabaseConfig()),
    UsersModule,
    ProductsModuleModule,
    AuthModule,
  ],
  controllers: [AppController, AuthModuleController],
  providers: [AppService, AuthModuleService],
})
export class AppModule {}
