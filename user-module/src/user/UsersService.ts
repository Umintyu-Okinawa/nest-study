import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, Prisma } from '@prisma/client';
import { CreateUserDto } from './dto/CreateUser.dto';
import { UpdateUserDto } from './dto/UpdateUser.dto';
import * as bcrypt from 'bcrypt';

/**
 * UsersService
 * ユーザー関連のビジネスロジックを処理するサービス
 */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 新規ユーザーを作成
   * @param createUserDto ユーザー作成情報
   * @returns 作成されたユーザー情報
   * @throws ConflictException メールアドレスまたは製品名が重複している場合
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    //パスワードをハッシュ化
    const passwordhash = await bcrypt.hash(createUserDto.password, 10);

    // メールアドレスの重複チェック
    const existingUserByEmail = await this.prisma.user.findFirst({
      where: { email: createUserDto.email },
    });

    if (existingUserByEmail) {
      throw new ConflictException(
        `メールアドレス「${createUserDto.email}」は既に登録されています`,
      );
    }

    // 製品名の重複チェック
    const existingUserByProductName = await this.prisma.user.findUnique({
      where: { productName: createUserDto.productName },
    });

    if (existingUserByProductName) {
      throw new ConflictException(
        `製品名「${createUserDto.productName}」は既に使用されています`,
      );
    }

    // 新規ユーザーを作成（デフォルトでUSERロールを設定）
    return await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        productName: createUserDto.productName,
        password: passwordhash,
        role: 'USER', // デフォルトロール
      },
    });
  }

  /**
   * IDでユーザーを取得
   * @param id ユーザーID
   * @returns ユーザー情報
   * @throws NotFoundException ユーザーが見つからない場合
   */
  async findOne(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`ID「${id}」のユーザーが存在しない場合`);
    }

    return user;
  }

  /**
   * ユーザー情報を更新
   * @param id ユーザーID
   * @param updateUserDto 更新情報
   * @returns 更新されたユーザー情報
   * @throws NotFoundException ユーザーが見つからない場合
   * @throws ConflictException メールアドレスまたは製品名が重複している場合
   */
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    // ユーザーの存在確認
    const user = await this.findOne(id);

    // 更新データを準備
    const updateData: Prisma.UserUpdateInput = {};

    // パスワードが更新される場合のみハッシュ化
    if (updateUserDto.password) {
      updateData.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    // メールアドレスが更新される場合、重複チェック（自分自身を除く）
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUserByEmail = await this.prisma.user.findFirst({
        where: { email: updateUserDto.email },
      });

      if (existingUserByEmail) {
        throw new ConflictException(
          `メールアドレス「${updateUserDto.email}」は既に登録されています`,
        );
      }
      updateData.email = updateUserDto.email;
    }

    // 製品名が更新される場合、重複チェック（自分自身を除く）
    if (updateUserDto.productName && updateUserDto.productName !== user.productName) {
      const existingUserByProductName = await this.prisma.user.findUnique({
        where: { productName: updateUserDto.productName },
      });

      if (existingUserByProductName) {
        throw new ConflictException(
          `製品名「${updateUserDto.productName}」は既に使用されています`,
        );
      }
      updateData.productName = updateUserDto.productName;
    }

    // ユーザー情報を更新
    return await this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * ユーザーを削除
   * @param id ユーザーID
   * @throws NotFoundException ユーザーが見つからない場合
   */
  async remove(id: number): Promise<void> {
    // ユーザーの存在確認
    await this.findOne(id);

    // ユーザーを削除
    await this.prisma.user.delete({
      where: { id },
    });
  }
}

