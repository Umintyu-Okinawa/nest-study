import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    ManyToOne,
    JoinColumn,
  } from 'typeorm';
import { User } from '../../user/entities/UserEntity';
  
  /**
   * ProductsModuleエンティティ
   * 製品情報を管理するためのデータベーステーブル定義
   */
  @Entity('products')
  export class ProductsModule {
   

    //主キー
    @PrimaryGeneratedColumn()
    id: number;
  
    /**
     * 製品名
     * 
     */
    @Column({ type: 'varchar', unique: true })
    name: string;
  
    /**
     * 説明
     * 
     */
    @Column({ type: 'varchar'})
    description: string;
  
  
    
    /**
     * 値段
     */
    @Column({ type: 'int' })
    price: number;



 /**
     * 在庫数
     */
 @Column({ type: 'int' })
 stock: number;


  /**
   * 作成者ID（外部キー）
   */
  @Column({ type: 'int', name: 'create_user_id' })
  createUserId: number;

  /**
   * 作成者とのリレーション
   */
  @ManyToOne(() => User)
  @JoinColumn({ name: 'create_user_id' })
  createUser: User;
  
  }
  