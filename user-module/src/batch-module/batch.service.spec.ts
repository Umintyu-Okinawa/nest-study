import { Test, TestingModule } from '@nestjs/testing';
import { BatchService } from './batch.service';
import { PrismaService } from '../prisma/prisma.service';
import { Logger } from '@nestjs/common';

/**
 * BatchServiceのユニットテスト
 */
describe('BatchService', () => {
  let service: BatchService;
  let prismaService: PrismaService;
  let loggerSpy: jest.SpyInstance;

  // PrismaServiceのモック
  const mockPrismaService = {
    product: {
      updateMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    // テストモジュールを作成
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BatchService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BatchService>(BatchService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Loggerのメソッドをスパイ
    loggerSpy = jest.spyOn(Logger.prototype, 'log');
    jest.spyOn(Logger.prototype, 'error');

    // モックをクリア
    jest.clearAllMocks();
  });

  afterEach(() => {
    // スパイをクリア
    jest.clearAllMocks();
  });

  /**
   * replenishProductStockメソッドのテスト
   */
  describe('replenishProductStock', () => {
    /**
     * 正常系: 在庫補充バッチ処理が正常に完了する場合
     */
    it('全ての商品の在庫を10に更新する', async () => {
      // モックの設定: updateManyが3件の更新を返す
      const mockUpdateResult = { count: 3 };
      mockPrismaService.product.updateMany.mockResolvedValue(mockUpdateResult);

      // テスト実行
      await service.replenishProductStock();

      // 検証: updateManyが正しい引数で呼ばれたことを確認
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledWith({
        data: {
          stock: 10,
        },
      });

      // 検証: ログが出力されたことを確認
      expect(Logger.prototype.log).toHaveBeenCalled();
      expect(Logger.prototype.error).not.toHaveBeenCalled();
    });

    /**
     * 異常系: データベースエラーが発生した場合
     */
    it('エラーが発生した場合、エラーログを出力し、処理を継続する', async () => {
      // モックの設定: updateManyがエラーを投げる
      const mockError = new Error('データベース接続エラー');
      mockPrismaService.product.updateMany.mockRejectedValue(mockError);

      // テスト実行（エラーが再スローされないことを確認）
      await expect(service.replenishProductStock()).resolves.not.toThrow();

      // 検証: updateManyが呼ばれたことを確認
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledTimes(1);

      // 検証: エラーログが出力されたことを確認
      expect(Logger.prototype.error).toHaveBeenCalled();
      expect(Logger.prototype.error).toHaveBeenCalledWith(
        expect.stringContaining('在庫補充バッチ処理中にエラーが発生しました'),
      );
    });

    /**
     * 正常系: 0件の商品がある場合でも正常に処理される
     */
    it('商品が0件の場合でも正常に処理される', async () => {
      // モックの設定: updateManyが0件の更新を返す
      const mockUpdateResult = { count: 0 };
      mockPrismaService.product.updateMany.mockResolvedValue(mockUpdateResult);

      // テスト実行
      await service.replenishProductStock();

      // 検証: updateManyが正しい引数で呼ばれたことを確認
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledWith({
        data: {
          stock: 10,
        },
      });

      // 検証: ログが出力されたことを確認
      expect(Logger.prototype.log).toHaveBeenCalled();
    });
  });

  /**
   * manualReplenishStockメソッドのテスト
   */
  describe('manualReplenishStock', () => {
    /**
     * 正常系: 手動在庫補充が正常に完了する場合
     */
    it('全ての商品の在庫を10に更新し、結果を返す', async () => {
      // モックの設定: updateManyが5件の更新を返す
      const mockUpdateResult = { count: 5 };
      mockPrismaService.product.updateMany.mockResolvedValue(mockUpdateResult);

      // テスト実行
      const result = await service.manualReplenishStock();

      // 検証: 正しい結果が返されたことを確認
      expect(result).toEqual(mockUpdateResult);
      expect(result.count).toBe(5);

      // 検証: updateManyが正しい引数で呼ばれたことを確認
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledTimes(1);
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledWith({
        data: {
          stock: 10,
        },
      });

      // 検証: ログが出力されたことを確認
      expect(Logger.prototype.log).toHaveBeenCalled();
      expect(Logger.prototype.error).not.toHaveBeenCalled();
    });

    /**
     * 異常系: データベースエラーが発生した場合、エラーを再スローする
     */
    it('エラーが発生した場合、エラーログを出力し、エラーを再スローする', async () => {
      // モックの設定: updateManyがエラーを投げる
      const mockError = new Error('データベース接続エラー');
      mockPrismaService.product.updateMany.mockRejectedValue(mockError);

      // テスト実行: エラーが再スローされることを確認
      await expect(service.manualReplenishStock()).rejects.toThrow(
        'データベース接続エラー',
      );

      // 検証: updateManyが呼ばれたことを確認
      expect(mockPrismaService.product.updateMany).toHaveBeenCalledTimes(1);

      // 検証: エラーログが出力されたことを確認
      expect(Logger.prototype.error).toHaveBeenCalled();
      expect(Logger.prototype.error).toHaveBeenCalledWith(
        expect.stringContaining('手動在庫補充バッチ処理中にエラーが発生しました'),
      );
    });

    /**
     * 正常系: 複数の商品を更新した場合、正しい件数が返される
     */
    it('複数の商品を更新した場合、正しい件数が返される', async () => {
      // モックの設定: updateManyが10件の更新を返す
      const mockUpdateResult = { count: 10 };
      mockPrismaService.product.updateMany.mockResolvedValue(mockUpdateResult);

      // テスト実行
      const result = await service.manualReplenishStock();

      // 検証: 正しい件数が返されたことを確認
      expect(result.count).toBe(10);
    });
  });

  /**
   * notifyAdminメソッドのテスト（間接的なテスト）
   */
  describe('notifyAdmin', () => {
    /**
     * 正常系: 成功時の通知がログに出力される
     */
    it('成功時の通知がログに出力される', async () => {
      // モックの設定: updateManyが成功を返す
      const mockUpdateResult = { count: 2 };
      mockPrismaService.product.updateMany.mockResolvedValue(mockUpdateResult);

      // テスト実行
      await service.replenishProductStock();

      // 検証: 管理者通知のログが出力されたことを確認
      expect(Logger.prototype.log).toHaveBeenCalledWith(
        expect.stringContaining('[管理者通知]'),
      );
    });

    /**
     * 異常系: エラー時の通知がログに出力される
     */
    it('エラー時の通知がログに出力される', async () => {
      // モックの設定: updateManyがエラーを投げる
      const mockError = new Error('データベース接続エラー');
      mockPrismaService.product.updateMany.mockRejectedValue(mockError);

      // テスト実行
      await service.replenishProductStock();

      // 検証: 管理者通知のエラーログが出力されたことを確認
      expect(Logger.prototype.error).toHaveBeenCalledWith(
        expect.stringContaining('[管理者通知]'),
      );
    });
  });
});

