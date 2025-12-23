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

//外部キー
 @Column()
  createUserId: number; 

  //参照先ユーザーこれがforegin key
  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'createUserId' }) 
  createUser: User;


  //作成日時
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  //更新日時
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}

  