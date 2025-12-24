import { Module } from '@nestjs/common';
import { UsersController } from './controller/UsersController';
import { UsersService } from './UsersService';

/**
 * UsersModule
 * ユーザー関連の機能を提供するモジュール
 */
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

