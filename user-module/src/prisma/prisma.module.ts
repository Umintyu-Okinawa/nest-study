import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * PrismaModule
 * PrismaServiceをグローバルに提供するモジュール
 * @Globalデコレータにより、他のモジュールでインポート不要で使用可能
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}

