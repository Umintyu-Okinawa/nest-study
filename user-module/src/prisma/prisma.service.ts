import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService
 * PrismaクライアントをNestJSで使用するためのサービス
 * アプリケーション起動時に接続を確立し、終了時に切断する
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  /**
   * モジュール初期化時にPrismaクライアントを接続
   */
  async onModuleInit() {
    await this.$connect();
  }

  /**
   * モジュール破棄時にPrismaクライアントを切断
   */
  async onModuleDestroy() {
    await this.$disconnect();
  }
}

