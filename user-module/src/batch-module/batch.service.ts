import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as cron from 'node-cron';

/**
 * BatchService
 * バッチ処理を実行するサービス
 */
@Injectable()
export class BatchService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BatchService.name);
  private cronJob: cron.ScheduledTask | null = null;

  constructor(private readonly prisma: PrismaService) {}

  /**
   * モジュール初期化時にスケジューラーを開始
   */
  onModuleInit() {
    this.startStockReplenishmentSchedule();
  }

  /**
   * モジュール破棄時にスケジューラーを停止
   */
  onModuleDestroy() {
    if (this.cronJob) {
      this.cronJob.stop();
      this.logger.log('在庫補充バッチ処理のスケジューラーを停止しました');
    }
  }

  /**
   * 在庫補充バッチ処理のスケジューラーを開始
   * 5分おきに実行されるように設定
   */
  private startStockReplenishmentSchedule(): void {
    // 5分おきに実行: '*/5 * * * *'
    this.cronJob = cron.schedule('*/5 * * * *', async () => {
      await this.replenishProductStock();
    });

    this.logger.log('在庫補充バッチ処理のスケジューラーを開始しました（5分おきに実行）');
  }

  /**
   * 商品の在庫補充バッチ処理
   * 全ての商品のstockを10に更新する
   */
  async replenishProductStock(): Promise<void> {
    const startTime = new Date();
    this.logger.log(`在庫補充バッチ処理を開始しました: ${startTime.toISOString()}`);

    try {
      // 全ての商品の在庫数を10に更新
      const result = await this.prisma.product.updateMany({
        data: {
          stock: 10,
        },
      });

      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();

      this.logger.log(
        `在庫補充バッチ処理が正常に完了しました: ${endTime.toISOString()}`,
      );
      this.logger.log(
        `処理件数: ${result.count}件, 処理時間: ${duration}ms`,
      );

      // 管理者通知（成功時）
      this.notifyAdmin(
        'success',
        `在庫補充バッチ処理が正常に完了しました。処理件数: ${result.count}件`,
      );
    } catch (error) {
      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();
      const errorMessage = error instanceof Error ? error.message : '不明なエラー';

      this.logger.error(
        `在庫補充バッチ処理中にエラーが発生しました: ${endTime.toISOString()}`,
      );
      this.logger.error(`エラーメッセージ: ${errorMessage}`);
      this.logger.error(`エラースタック: ${error instanceof Error ? error.stack : 'スタック情報なし'}`);
      this.logger.error(`処理時間: ${duration}ms`);

      // 管理者通知（エラー時）
      this.notifyAdmin(
        'error',
        `在庫補充バッチ処理中にエラーが発生しました: ${errorMessage}`,
      );

      // エラーを再スローしない（バッチ処理が停止しないように）
    }
  }

  /**
   * 管理者に通知を送信
   * @param type 通知タイプ（'success' | 'error'）
   * @param message 通知メッセージ
   */
  private notifyAdmin(type: 'success' | 'error', message: string): void {
    // ここではログ出力のみ実装
    // 実際のプロダクション環境では、メール送信、Slack通知、監視システムへの通知などを実装
    if (type === 'error') {
      this.logger.error(`[管理者通知] ${message}`);
    } else {
      this.logger.log(`[管理者通知] ${message}`);
    }

    // 将来的な拡張例：
    // - メール送信: await this.emailService.sendAdminNotification(type, message);
    // - Slack通知: await this.slackService.sendAlert(type, message);
    // - 監視システム: await this.monitoringService.report(type, message);
  }

  /**
   * 手動で在庫補充バッチ処理を実行（テスト用）
   */
  async manualReplenishStock(): Promise<{ count: number }> {
    const startTime = new Date();
    this.logger.log(`手動在庫補充バッチ処理を開始しました: ${startTime.toISOString()}`);

    try {
      const result = await this.prisma.product.updateMany({
        data: {
          stock: 10,
        },
      });

      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();

      this.logger.log(
        `手動在庫補充バッチ処理が正常に完了しました: ${endTime.toISOString()}`,
      );
      this.logger.log(
        `処理件数: ${result.count}件, 処理時間: ${duration}ms`,
      );

      return result;
    } catch (error) {
      const endTime = new Date();
      const duration = endTime.getTime() - startTime.getTime();
      const errorMessage = error instanceof Error ? error.message : '不明なエラー';

      this.logger.error(
        `手動在庫補充バッチ処理中にエラーが発生しました: ${endTime.toISOString()}`,
      );
      this.logger.error(`エラーメッセージ: ${errorMessage}`);
      this.logger.error(`処理時間: ${duration}ms`);

      this.notifyAdmin(
        'error',
        `手動在庫補充バッチ処理中にエラーが発生しました: ${errorMessage}`,
      );

      throw error;
    }
  }
}

