import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities/UserEntity';
import { UsersService } from '../user/UsersService';
import { CreateUserDto } from '../user/dto/CreateUser.dto';
import { LoginDto } from './dto/LoginDto';
import * as bcrypt from 'bcrypt';

/**
 * AuthModuleService
 * 認証関連のビジネスロジックを処理するサービス
 */
@Injectable()
export class AuthModuleService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService, // UsersServiceを注入
  ) {}

  /**
   * ユーザーログイン
   * @param loginDto ログイン情報（メールアドレスとパスワード）
   * @returns JWTトークンとユーザー情報
   * @throws UnauthorizedException メールアドレスまたはパスワードが正しくない場合
   */
  async login(loginDto: LoginDto): Promise<{ access_token: string; user: User }> {
    // ユーザーをメールアドレスで検索
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('メールアドレスまたはパスワードが正しくありません');
    }

    // パスワードを検証
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('メールアドレスまたはパスワードが正しくありません');
    }

    // JWTペイロード（トークンに含める情報）
    const payload = {
      sub: user.id, // ユーザーID
      email: user.email, // メールアドレス
    };

    // JWTトークンを生成
    const access_token = await this.jwtService.signAsync(payload);

    // パスワードをレスポンスから除外
    const { password, ...userWithoutPassword } = user;

    return {
      access_token,
      user: userWithoutPassword as User,
    };
  }

  /**
   * ユーザー登録
   * @param createUserDto ユーザー作成情報
   * @returns 作成されたユーザー情報（パスワードを除く）
   */
  async register(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    // UsersServiceのcreateメソッドを使用してユーザーを作成
    const user = await this.usersService.create(createUserDto);

    // パスワードをレスポンスから除外
    const { password, ...userWithoutPassword } = user;

    return userWithoutPassword as Omit<User, 'password'>;
  }

  /**
   * JWTペイロードからユーザー情報を取得
   * @param payload JWTペイロード
   * @returns ユーザー情報
   * @throws UnauthorizedException ユーザーが見つからない場合
   */
  async validateUser(payload: any): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('ユーザーが見つかりません');
    }

    return user;
  }
}
