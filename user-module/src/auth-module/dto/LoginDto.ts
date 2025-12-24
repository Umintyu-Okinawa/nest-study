import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * LoginDto
 * ログイン時のリクエストボディのバリデーション用DTO
 */
export class LoginDto {
  /**
   * メールアドレス
   * 必須、メール形式である必要がある
   */
  @IsEmail({}, { message: '有効なメールアドレス形式でなければなりません' })
  email: string;

  /**
   * パスワード
   * 必須、6文字以上
   */
  @IsString({ message: 'パスワードは文字列である必要があります' })
  @MinLength(6, { message: 'パスワードは6文字以上である必要があります' })
  password: string;
}

