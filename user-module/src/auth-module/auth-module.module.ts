import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModuleController } from './auth-module.controller';
import { AuthModuleService } from './auth-module.service';
import { User } from '../user/entities/UserEntity';
import { UsersModule } from '../user/UsersModule';
import { getJwtConfig } from './config/jwt.config';

/**
 * AuthModule
 * 認証関連の機能を提供するモジュール
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([User]), // Userエンティティを使用
    JwtModule.registerAsync({
      useFactory: getJwtConfig, // JWT設定を読み込む
    }),
    UsersModule, // UsersServiceを使用するためにインポート
  ],
  controllers: [AuthModuleController],
  providers: [AuthModuleService],
  exports: [AuthModuleService], // 他のモジュールで使用できるようにエクスポート
})
export class AuthModule {}

