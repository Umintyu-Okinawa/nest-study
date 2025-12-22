import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Userエンティティ
 * ユーザー情報を管理するためのデータベーステーブル定義
 */
@Entity('users')
export class User {
  /**
   * ユーザーID（主キー）
   * 数値型で自動インクリメント
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * メールアドレス
   * 一意制約を設定
   */
  @Column({ type: 'varchar', length: 255 })
  email: string;

  /**
   * 製品名
   * 一意制約を設定（重複不可）
   */
  @Column({ type: 'varchar', length: 255, unique: true })
  productName: string;


  
  /**
   * パスワード
   * 文字列型で定義
   */
  @Column({ type: 'varchar', length: 255 })
  password: string;

}

