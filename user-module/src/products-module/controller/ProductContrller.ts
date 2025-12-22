import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ProductsService } from '../products.service';
import { CreateProductDto } from '../dto/CreateProduct.dto';
import { ProductsModule } from '../entities/ProductsModule';

/**
 * ProductController
 * 商品関連のHTTPリクエストを処理するコントローラー
 */
@Controller('products')
export class ProductController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * 新規商品を登録
   * @param createProductDto 商品作成情報
   * @returns 作成された商品情報
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async create(@Body() createProductDto: CreateProductDto): Promise<ProductsModule> {
    return await this.productsService.create(createProductDto);
  }
}
