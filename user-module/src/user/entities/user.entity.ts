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
   * UUID形式で自動生成
   */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * ユーザー名
   */
  @Column({ type: 'varchar', length: 100 })
  name: string;

  /**
   * メールアドレス
   * 一意制約を設定
   */
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  /**
   * レコード作成日時
   * 自動的に設定される
   */
  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  /**
   * レコード更新日時
   * 自動的に更新される
   */
  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;
}

