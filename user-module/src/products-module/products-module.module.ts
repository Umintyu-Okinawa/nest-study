import { Module } from '@nestjs/common';
import { ProductController } from './controller/ProductContrller';
import { ProductsService } from './products.service';

/**
 * ProductsModule
 * 商品関連の機能を提供するモジュール
 */
@Module({
  controllers: [ProductController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModuleModule {}
