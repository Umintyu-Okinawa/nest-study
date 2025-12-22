import { IsString, IsNotEmpty, IsInt, Min, MaxLength } from 'class-validator';

/**
 * CreateProductDto
 * 新規商品作成時のリクエストボディのバリデーション用DTO
 */
export class CreateProductDto {
  /**
   * 製品名
   * 必須、文字列型
   */
  @IsString({ message: '製品名は文字列である必要があります' })
  @IsNotEmpty({ message: '製品名は必須です' })
  @MaxLength(255, { message: '製品名は255文字以内で入力してください' })
  name: string;

  /**
   * 説明
   * 必須、文字列型
   */
  @IsString({ message: '説明は文字列である必要があります' })
  @IsNotEmpty({ message: '説明は必須です' })
  description: string;

  /**
   * 値段
   * 必須、整数型、0以上
   */
  @IsInt({ message: '値段は整数である必要があります' })
  @Min(0, { message: '値段は0以上である必要があります' })
  price: number;

  /**
   * 在庫数
   * 必須、整数型、0以上
   */
  @IsInt({ message: '在庫数は整数である必要があります' })
  @Min(0, { message: '在庫数は0以上である必要があります' })
  stock: number;

  /**
   * 作成者ID
   * 必須、整数型
   */
  @IsInt({ message: '作成者IDは整数である必要があります' })
  @IsNotEmpty({ message: '作成者IDは必須です' })
  createUserId: number;
}

