import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './user/UsersModule';
import { ProductsModuleModule } from './products-module/products-module.module';
import { AuthModule } from './auth-module/auth-module.module';
import { BatchModule } from './batch-module/batch.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule, // PrismaModuleを追加（グローバルなので他のモジュールで自動的に使用可能）
    UsersModule,
    ProductsModuleModule,
    AuthModule,
    BatchModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
