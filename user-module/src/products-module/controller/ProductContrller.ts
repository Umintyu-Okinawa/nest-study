import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Request,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from '../products.service';
import { CreateProductDto } from '../dto/CreateProduct.dto';
import { UpdateProductDto } from '../dto/UpdateProduct.dto';
import { Product, User } from '@prisma/client';
import { JwtAuthGuard } from '../../auth-module/config/jwt-auth.guard';
import { RolesGuard } from '../../auth-module/guards/roles.guard';
import { Roles } from '../../auth-module/decorators/roles.decorator';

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
   * @param req リクエストオブジェクト（JWT認証ガードによりuserプロパティが追加される）
   * @returns 作成された商品情報
   */
  @Post()
  @UseGuards(JwtAuthGuard) // JWT認証ガードを適用
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async create(
    @Body() createProductDto: CreateProductDto,
    @Request() req: { user: User }, // 認証されたユーザー情報を取得
  ): Promise<Product> {
    // ログインしているユーザーのIDをcreateUserIdに設定
    return await this.productsService.create(createProductDto, req.user.id);
  }

  /**
   * IDで商品を取得
   * @param id 商品ID
   * @param req リクエストオブジェクト（JWT認証ガードによりuserプロパティが追加される）
   * @returns 商品情報
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard) // JWT認証ガードを適用
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: User },
  ): Promise<Product> {
    return await this.productsService.findOne(id, req.user.id);
  }

  /**
   * 商品情報を更新
   * @param id 商品ID
   * @param updateProductDto 更新情報
   * @param req リクエストオブジェクト（JWT認証ガードによりuserプロパティが追加される）
   * @returns 更新された商品情報
   */
  @Put(':id')
  @UseGuards(JwtAuthGuard) // JWT認証ガードを適用
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
    @Request() req: { user: User },
  ): Promise<Product> {
    // ログインしているユーザーのIDをcreateUserIdとして渡す（商品の作成者のみ更新可能）
    return await this.productsService.update(id, updateProductDto, req.user.id);
  }

  /**
   * 商品を削除
   * @param id 商品ID
   * @param req リクエストオブジェクト（JWT認証ガードによりuserプロパティが追加される）
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard) // JWT認証ガードとロールガードを適用
  @Roles('ADMIN') // 管理者ロールのみ削除可能
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: { user: User },
  ): Promise<void> {
    // 管理者はすべての商品を削除可能（createUserIdを渡さない）
    return await this.productsService.remove(id);
  }
}
