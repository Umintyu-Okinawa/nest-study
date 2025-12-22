import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './controller/UsersController';
import { UsersService } from './UsersService';
import { User } from './entities/UserEntity';

/**
 * UsersModule
 * ユーザー関連の機能を提供するモジュール
 */
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

