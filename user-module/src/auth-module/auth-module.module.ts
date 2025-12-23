import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthModuleController } from './auth-module.controller';
import { AuthModuleService } from './auth-module.service';
import { UsersModule } from '../user/UsersModule';
import { getJwtConfig } from './config/jwt.config';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './config/jwt.strategy';

/**
 * AuthModule
 * 認証関連の機能を提供するモジュール
 */
@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      useFactory: getJwtConfig, // JWT設定を読み込む
    }),
    UsersModule, // UsersServiceを使用するためにインポート
  ],
  controllers: [AuthModuleController],
  providers: [AuthModuleService, JwtStrategy],
  exports: [AuthModuleService], // 他のモジュールで使用できるようにエクスポート
})
export class AuthModule {}

