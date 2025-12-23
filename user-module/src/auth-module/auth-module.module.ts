import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModuleController } from './auth-module.controller';
import { AuthModuleService } from './auth-module.service';
import { User } from '../user/entities/UserEntity';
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
  ],
  controllers: [AuthModuleController],
  providers: [AuthModuleService],
  exports: [AuthModuleService], // 他のモジュールで使用できるようにエクスポート
})
export class AuthModule {}

