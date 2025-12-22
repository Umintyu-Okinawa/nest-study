import { IsEmail, IsString, IsNotEmpty, MaxLength, Min, MinLength } from 'class-validator';

/**
 * CreateUserDto
 * 新規ユーザー作成時のリクエストボディのバリデーション用DTO
 */
export class CreateUserDto {
 
  @IsEmail({}, { message: '有効なメールアドレス形式でなければなりません' })
  email: string;


 
  @MaxLength(50, { message: '最大長は50文字とします。' })
  productName: string;

 
 
  @MinLength(6,{message: '最小値は6文字とします。'})
  password: string;
}

