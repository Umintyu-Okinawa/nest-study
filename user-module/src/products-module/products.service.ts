import { Injectable, ConflictException, NotFoundException, ForbiddenException } from '@nestjs/common';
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
   * @param createUserId 作成者ID（認証されたユーザーID）
   * @returns 作成された商品情報
   * @throws NotFoundException 作成者が存在しない場合
   * @throws ConflictException 製品名が重複している場合
   */
  async create(createProductDto: CreateProductDto, createUserId: number): Promise<Product> {
    // 作成者の存在確認
    const createUser = await this.prisma.user.findUnique({
      where: { id: createUserId },
    });

    if (!createUser) {
      throw new NotFoundException(
        `ID「${createUserId}」のユーザーが見つかりません`,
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
        createUserId: createUserId, // 認証されたユーザーIDを設定
      },
      include: {
        createUser: true, // 作成者情報も一緒に取得
      },
    });
  }

  /**
   * IDで商品を取得
   * @param id 商品ID
   * @param createUserId 作成者ID（フィルタリング用、オプション）
   * @returns 商品情報
   * @throws NotFoundException 商品が見つからない場合
   * @throws ForbiddenException 商品の作成者IDが一致しない場合（createUserIdが指定されている場合）
   */
  async findOne(id: number, createUserId?: number): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        createUser: true, // 作成者情報も一緒に取得
      },
    });

    if (!product) {
      throw new NotFoundException(`ID「${id}」の商品が見つかりません`);
    }

    // createUserIdが指定されている場合、フィルタリング
    if (createUserId !== undefined && product.createUserId !== createUserId) {
      throw new ForbiddenException('この商品にアクセスする権限がありません');
    }

    return product;
  }

  /**
   * 商品情報を更新
   * @param id 商品ID
   * @param updateProductDto 更新情報
   * @param createUserId 作成者ID（認証されたユーザーID）
   * @returns 更新された商品情報
   * @throws NotFoundException 商品が見つからない場合
   * @throws ForbiddenException 商品の作成者IDが一致しない場合
   * @throws ConflictException 製品名が重複している場合
   */
  async update(
    id: number,
    updateProductDto: UpdateProductDto,
    createUserId: number,
  ): Promise<Product> {
    // 商品の存在確認（createUserIdでフィルタリング）
    const product = await this.findOne(id, createUserId);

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
   * @param createUserId 作成者ID（認証されたユーザーID、オプション）
   * @throws NotFoundException 商品が見つからない場合
   * @throws ForbiddenException 商品の作成者IDが一致しない場合（createUserIdが指定されている場合）
   */
  async remove(id: number, createUserId?: number): Promise<void> {
    // 商品の存在確認
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`ID「${id}」の商品が見つかりません`);
    }

    // createUserIdが指定されている場合、作成者のみ削除可能
    if (createUserId !== undefined && product.createUserId !== createUserId) {
      throw new ForbiddenException('この商品を削除する権限がありません');
    }

    // 商品を削除
    await this.prisma.product.delete({
      where: { id },
    });
  }
}

