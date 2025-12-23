import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/UserEntity';
import { CreateUserDto } from './dto/CreateUser.dto';
import { UpdateUserDto } from './dto/UpdateUser.dto';
import * as bcrypt from 'bcrypt';

/**
 * UsersService
 * ユーザー関連のビジネスロジックを処理するサービス
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 新規ユーザーを作成
   * @param createUserDto ユーザー作成情報
   * @returns 作成されたユーザー情報
   * @throws ConflictException メールアドレスまたは製品名が重複している場合
   */
  async create(createUserDto: CreateUserDto): Promise<User> {

    //パスワードをハッシュ化
    const passwordhash = await bcrypt.hash(createUserDto.password, 10);
    createUserDto.password = passwordhash;

    // メールアドレスの重複チェック
    const existingUserByEmail = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUserByEmail) {
      throw new ConflictException(
        `メールアドレス「${createUserDto.email}」は既に登録されています`,
      );
    }

    // 製品名の重複チェック
    const existingUserByProductName = await this.userRepository.findOne({
      where: { productName: createUserDto.productName },
    });

    if (existingUserByProductName) {
      throw new ConflictException(
        `製品名「${createUserDto.productName}」は既に使用されています`,
      );
    }

    // 新規ユーザーを作成
    const user = this.userRepository.create(createUserDto);
    return await this.userRepository.save(user);
  }

  /**
   * IDでユーザーを取得
   * @param id ユーザーID
   * @returns ユーザー情報
   * @throws NotFoundException ユーザーが見つからない場合
   */
  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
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

    // パスワードが更新される場合のみハッシュ化
    if (updateUserDto.password) {
      const passwordhash = await bcrypt.hash(updateUserDto.password, 10);
      updateUserDto.password = passwordhash;
    }

    // メールアドレスが更新される場合、重複チェック（自分自身を除く）
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUserByEmail = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUserByEmail) {
        throw new ConflictException(
          `メールアドレス「${updateUserDto.email}」は既に登録されています`,
        );
      }
    }

    // 製品名が更新される場合、重複チェック（自分自身を除く）
    if (updateUserDto.productName && updateUserDto.productName !== user.productName) {
      const existingUserByProductName = await this.userRepository.findOne({
        where: { productName: updateUserDto.productName },
      });

      if (existingUserByProductName) {
        throw new ConflictException(
          `製品名「${updateUserDto.productName}」は既に使用されています`,
        );
      }
    }

    // ユーザー情報を更新
    Object.assign(user, updateUserDto);
    return await this.userRepository.save(user);
  }

  /**
   * ユーザーを削除
   * @param id ユーザーID
   * @throws NotFoundException ユーザーが見つからない場合
   */
  async remove(id: number): Promise<void> {
    // ユーザーの存在確認
    const user = await this.findOne(id);

    // ユーザーを削除
    await this.userRepository.remove(user);
  }
}

