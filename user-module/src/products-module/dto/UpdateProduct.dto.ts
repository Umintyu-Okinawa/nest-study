import { IsString, IsInt, Min, MaxLength, IsOptional } from 'class-validator';

/**
 * UpdateProductDto
 * 商品更新時のリクエストボディのバリデーション用DTO
 */
export class UpdateProductDto {
  /**
   * 製品名
   * オプション、文字列型
   */
  @IsOptional()
  @IsString({ message: '製品名は文字列である必要があります' })
  @MaxLength(255, { message: '製品名は255文字以内で入力してください' })
  name?: string;

  /**
   * 説明
   * オプション、文字列型
   */
  @IsOptional()
  @IsString({ message: '説明は文字列である必要があります' })
  description?: string;

  /**
   * 値段
   * オプション、整数型、0以上
   */
  @IsOptional()
  @IsInt({ message: '値段は整数である必要があります' })
  @Min(0, { message: '値段は0以上である必要があります' })
  price?: number;

  /**
   * 在庫数
   * オプション、整数型、0以上
   */
  @IsOptional()
  @IsInt({ message: '在庫数は整数である必要があります' })
  @Min(0, { message: '在庫数は0以上である必要があります' })
  stock?: number;
}

