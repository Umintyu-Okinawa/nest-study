import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/UserEntity';
import { CreateUserDto } from './dto/CreateUser.dto';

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
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    // 製品名の重複チェック
    const existingUser = await this.userRepository.findOne({
      where: { productName: createUserDto.productName },
    });

    if (existingUser) {
      throw new ConflictException(
        `製品名「${createUserDto.productName}」は既に使用されています`,
      );
    }

    // 新規ユーザーを作成
    const user = this.userRepository.create(createUserDto);
    return await this.userRepository.save(user);
  }
}

