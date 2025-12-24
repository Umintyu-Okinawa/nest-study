import { Module } from '@nestjs/common';
import { ProductController } from './controller/ProductContrller';
import { ProductsService } from './products.service';
import { AuthModule } from '../auth-module/auth-module.module';

/**
 * ProductsModule
 * 商品関連の機能を提供するモジュール
 */
@Module({
  imports: [AuthModule], // AuthModuleをインポートしてJwtAuthGuardを使えるようにする
  controllers: [ProductController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModuleModule {}
