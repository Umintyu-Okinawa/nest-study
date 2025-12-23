import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthModuleService } from './auth-module.service';
import { LoginDto } from './dto/LoginDto';
import { CreateUserDto } from '../user/dto/CreateUser.dto';
import { User } from '../user/entities/UserEntity';

/**
 * AuthModuleController
 * 認証関連のHTTPリクエストを処理するコントローラー
 */
@Controller('auth')
export class AuthModuleController {
  constructor(private readonly authModuleService: AuthModuleService) {}

  /**
   * ユーザー登録
   * @param createUserDto ユーザー作成情報
   * @returns 作成されたユーザー情報（パスワードを除く）
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async register(@Body() createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    return await this.authModuleService.register(createUserDto);
  }

  /**
   * ユーザーログイン
   * @param loginDto ログイン情報（メールアドレスとパスワード）
   * @returns JWTトークンとユーザー情報
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async login(@Body() loginDto: LoginDto) {
    return await this.authModuleService.login(loginDto);
  }
}
