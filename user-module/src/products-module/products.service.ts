import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductsModule } from './entities/ProductsModule';
import { CreateProductDto } from './dto/CreateProduct.dto';
import { User } from '../user/entities/UserEntity';

/**
 * ProductsService
 * 商品関連のビジネスロジックを処理するサービス
 */
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductsModule)
    private readonly productsRepository: Repository<ProductsModule>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 新規商品を作成
   * @param createProductDto 商品作成情報
   * @returns 作成された商品情報
   * @throws NotFoundException 作成者が存在しない場合
   * @throws ConflictException 製品名が重複している場合
   */
  async create(createProductDto: CreateProductDto): Promise<ProductsModule> {
    // 作成者の存在確認
    const createUser = await this.userRepository.findOne({
      where: { id: createProductDto.createUserId },
    });

    if (!createUser) {
      throw new NotFoundException(
        `ID「${createProductDto.createUserId}」のユーザーが見つかりません`,
      );
    }

    // 製品名の重複チェック
    const existingProduct = await this.productsRepository.findOne({
      where: { name: createProductDto.name },
    });

    if (existingProduct) {
      throw new ConflictException(
        `製品名「${createProductDto.name}」は既に使用されています`,
      );
    }

    // 新規商品を作成
    const product = this.productsRepository.create({
      ...createProductDto,
      createUser: createUser,
    });

    return await this.productsRepository.save(product);
  }

  /**
   * IDで商品を取得
   * @param id 商品ID
   * @returns 商品情報
   * @throws NotFoundException 商品が見つからない場合
   */
  async findOne(id: number): Promise<ProductsModule> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['createUser'], // 作成者情報も一緒に取得
    });

    if (!product) {
      throw new NotFoundException(`ID「${id}」の商品が見つかりません`);
    }

    return product;
  }
}

