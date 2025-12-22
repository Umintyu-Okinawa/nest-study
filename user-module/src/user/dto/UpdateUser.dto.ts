import { IsEmail, IsString, IsNotEmpty, MaxLength, IsOptional } from 'class-validator';

/**
 * UpdateUserDto
 * ユーザー更新時のリクエストボディのバリデーション用DTO
 */
export class UpdateUserDto {
  /**
   * メールアドレス
   * オプション、メール形式である必要がある
   */
  @IsOptional()
  @IsEmail({}, { message: '有効なメールアドレスを入力してください' })
  @MaxLength(255, { message: 'メールアドレスは255文字以内で入力してください' })
  email?: string;

  /**
   * 製品名
   * オプション、255文字以内
   */
  @IsOptional()
  @IsString({ message: '製品名は文字列である必要があります' })
  @MaxLength(255, { message: '製品名は255文字以内で入力してください' })
  productName?: string;

  /**
   * パスワード
   * オプション、255文字以内
   */
  @IsOptional()
  @IsString({ message: 'パスワードは文字列である必要があります' })
  @MaxLength(255, { message: 'パスワードは255文字以内で入力してください' })
  password?: string;
}

