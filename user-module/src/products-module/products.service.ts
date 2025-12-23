import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Product, Prisma } from '@prisma/client';
import { CreateProductDto } from './dto/CreateProduct.dto';
import { UpdateProductDto } from './dto/UpdateProduct.dto';

/**
 * ProductsService
 * 商品関連のビジネスロジックを処理するサービス
 */
@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 新規商品を作成
   * @param createProductDto 商品作成情報
   * @returns 作成された商品情報
   * @throws NotFoundException 作成者が存在しない場合
   * @throws ConflictException 製品名が重複している場合
   */
  async create(createProductDto: CreateProductDto): Promise<Product> {
    // 作成者の存在確認
    const createUser = await this.prisma.user.findUnique({
      where: { id: createProductDto.createUserId },
    });

    if (!createUser) {
      throw new NotFoundException(
        `ID「${createProductDto.createUserId}」のユーザーが見つかりません`,
      );
    }

    // 製品名の重複チェック
    const existingProduct = await this.prisma.product.findUnique({
      where: { name: createProductDto.name },
    });

    if (existingProduct) {
      throw new ConflictException(
        `製品名「${createProductDto.name}」は既に使用されています`,
      );
    }

    // 新規商品を作成
    return await this.prisma.product.create({
      data: {
        name: createProductDto.name,
        description: createProductDto.description,
        price: createProductDto.price,
        stock: createProductDto.stock,
        createUserId: createProductDto.createUserId,
      },
      include: {
        createUser: true, // 作成者情報も一緒に取得
      },
    });
  }

  /**
   * IDで商品を取得
   * @param id 商品ID
   * @returns 商品情報
   * @throws NotFoundException 商品が見つからない場合
   */
  async findOne(id: number): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        createUser: true, // 作成者情報も一緒に取得
      },
    });

    if (!product) {
      throw new NotFoundException(`ID「${id}」の商品が見つかりません`);
    }

    return product;
  }

  /**
   * 商品情報を更新
   * @param id 商品ID
   * @param updateProductDto 更新情報
   * @returns 更新された商品情報
   * @throws NotFoundException 商品が見つからない場合
   * @throws ConflictException 製品名が重複している場合
   */
  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    // 商品の存在確認
    const product = await this.findOne(id);

    // 更新データを準備
    const updateData: Prisma.ProductUpdateInput = {};

    // 製品名が更新される場合、重複チェック（自分自身を除く）
    if (updateProductDto.name && updateProductDto.name !== product.name) {
      const existingProduct = await this.prisma.product.findUnique({
        where: { name: updateProductDto.name },
      });

      if (existingProduct) {
        throw new ConflictException(
          `製品名「${updateProductDto.name}」は既に使用されています`,
        );
      }
      updateData.name = updateProductDto.name;
    }

    if (updateProductDto.description !== undefined) {
      updateData.description = updateProductDto.description;
    }
    if (updateProductDto.price !== undefined) {
      updateData.price = updateProductDto.price;
    }
    if (updateProductDto.stock !== undefined) {
      updateData.stock = updateProductDto.stock;
    }

    // 商品情報を更新
    return await this.prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        createUser: true,
      },
    });
  }

  /**
   * 商品を削除
   * @param id 商品ID
   * @throws NotFoundException 商品が見つからない場合
   */
  async remove(id: number): Promise<void> {
    // 商品の存在確認
    await this.findOne(id);

    // 商品を削除
    await this.prisma.product.delete({
      where: { id },
    });
  }
}

