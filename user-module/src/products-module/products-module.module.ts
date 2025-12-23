import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductController } from './controller/ProductContrller';
import { ProductsService } from './products.service';
import { ProductsModule as ProductEntity } from './entities/ProductsModule';
import { User } from '../user/entities/UserEntity';

/**
 * ProductsModule
 * 商品関連の機能を提供するモジュール
 */
@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity, User])],
  controllers: [ProductController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModuleModule {}
