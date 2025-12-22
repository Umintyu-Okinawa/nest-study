import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ProductsService } from '../products.service';
import { CreateProductDto } from '../dto/CreateProduct.dto';
import { UpdateProductDto } from '../dto/UpdateProduct.dto';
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

  /**
   * IDで商品を取得
   * @param id 商品ID
   * @returns 商品情報
   */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<ProductsModule> {
    return await this.productsService.findOne(id);
  }

  /**
   * 商品情報を更新
   * @param id 商品ID
   * @param updateProductDto 更新情報
   * @returns 更新された商品情報
   */
  @Put(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ): Promise<ProductsModule> {
    return await this.productsService.update(id, updateProductDto);
  }

  /**
   * 商品を削除
   * @param id 商品ID
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return await this.productsService.remove(id);
  }
}
