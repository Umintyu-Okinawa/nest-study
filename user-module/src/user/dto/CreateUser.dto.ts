import { IsEmail, IsString, IsNotEmpty, MaxLength } from 'class-validator';

/**
 * CreateUserDto
 * 新規ユーザー作成時のリクエストボディのバリデーション用DTO
 */
export class CreateUserDto {
  /**
   * メールアドレス
   * 必須、メール形式である必要がある
   */
  @IsEmail({}, { message: '有効なメールアドレスを入力してください' })
  @IsNotEmpty({ message: 'メールアドレスは必須です' })
  @MaxLength(255, { message: 'メールアドレスは255文字以内で入力してください' })
  email: string;

  /**
   * 製品名
   * 必須、255文字以内
   */
  @IsString({ message: '製品名は文字列である必要があります' })
  @IsNotEmpty({ message: '製品名は必須です' })
  @MaxLength(255, { message: '製品名は255文字以内で入力してください' })
  productName: string;

  /**
   * パスワード
   * 必須、255文字以内
   */
  @IsString({ message: 'パスワードは文字列である必要があります' })
  @IsNotEmpty({ message: 'パスワードは必須です' })
  @MaxLength(255, { message: 'パスワードは255文字以内で入力してください' })
  password: string;
}

