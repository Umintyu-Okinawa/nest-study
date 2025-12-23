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

/**
 * AuthModuleController
 * 認証関連のHTTPリクエストを処理するコントローラー
 */
@Controller('auth')
export class AuthModuleController {
  constructor(private readonly authModuleService: AuthModuleService) {}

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
