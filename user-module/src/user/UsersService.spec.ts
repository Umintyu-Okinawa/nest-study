import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { UsersService } from './UsersService';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/CreateUser.dto';
import { UpdateUserDto } from './dto/UpdateUser.dto';
import { User, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

// bcryptをモック
jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: PrismaService;

  // モックデータ
  const mockUser: User = {
    id: 1,
    email: 'test@example.com',
    productName: 'test_product',
    password: 'hashed_password',
    role: Role.USER,
  };
  //モックデータ
  const mockCreateUserDto: CreateUserDto = {
    email: 'test@example.com',
    productName: 'test_product',
    password: 'password123',
  };

  // PrismaServiceのモック
  const mockPrismaService = {
    user: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prismaService = module.get<PrismaService>(PrismaService);

    // 各テスト前にモックをリセット
    jest.clearAllMocks();
  });








  //createメソッドのテスト
  describe('createでユーザー作成とバリデーションエラーのテストです', () => {
    it('正常系: 有効なユーザーを作成できる', async () => {
      // モックの設定
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      mockPrismaService.user.findFirst.mockResolvedValue(null); // メールアドレス重複なし
      mockPrismaService.user.findUnique.mockResolvedValue(null); // 製品名重複なし
      mockPrismaService.user.create.mockResolvedValue(mockUser);

      // 実行
      const result = await service.create(mockCreateUserDto);

      // 検証
      //ユーザー作成が成功したことを確認
      expect(result).toEqual(mockUser);
      //bcrypt.hashが正しく呼ばれたことを確認()
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      //有効なデータが正しく渡されているかの確認    
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          productName: 'test_product',
          password: 'hashed_password',
          role: 'USER',
        },
      });
    });

    it('異常系: メールアドレスが重複している場合、ConflictExceptionを投げる', async () => {
      // モックの設定
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      mockPrismaService.user.findFirst.mockResolvedValue(mockUser); // メールアドレス重複

      // 実行と検証
      await expect(service.create(mockCreateUserDto)).rejects.toThrow(
        ConflictException,
      );
      //重複チェック後はcreateが呼ばれないことを確認
      expect(mockPrismaService.user.create).not.toHaveBeenCalled();
    });

    //バリデーションエラーのテスト
    it('異常系: 製品名が重複している場合、ConflictExceptionを投げる', async () => {
      // モックの設定
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      mockPrismaService.user.findFirst.mockResolvedValue(null); // メールアドレス重複なし
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser); // 製品名重複

      // 実行と検証
      await expect(service.create(mockCreateUserDto)).rejects.toThrow(
        ConflictException,
      );
      //重複チェック後はcreateが呼ばれないことを確認
      expect(mockPrismaService.user.create).not.toHaveBeenCalled();
    });
  });








  //findOneメソッドのテスト
  describe('findOneでユーザー取得のテストです', () => {
    it('正常系: 存在するユーザーIDを指定してユーザーが取得できる', async () => {
      // モックの設定
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      // 実行
      const result = await service.findOne(1);

      // 検証
      //ユーザーが正しく取得できたことを確認
      expect(result).toEqual(mockUser);
      //正しいIDで検索されていることを確認
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    //存在しないIDを指定した場合、適切な例外を投げることの確認
    it('異常系: 存在しないIDを指定した場合、NotFoundExceptionを投げる', async () => {
      // モックの設定
      mockPrismaService.user.findUnique.mockResolvedValue(null); // ユーザーが見つからない

      // 実行と検証
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      //正しいIDで検索されていることを確認
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 999 },
      });
    });
  });









  //updateメソッドのテスト
  describe('updateでユーザー更新のテストです', () => {
    it('正常系: 存在するIDと有効なデータでユーザーが更新されていることを確認する', async () => {
      // モックの設定
      const updatedUser: User = {
        ...mockUser,
        email: 'updated@example.com',
        productName: 'updated_product',
      };
      mockPrismaService.user.findUnique
        .mockResolvedValueOnce(mockUser) // findOne用（最初の呼び出し）
        .mockResolvedValueOnce(null); // 製品名重複チェック用（2回目の呼び出し）
      mockPrismaService.user.findFirst.mockResolvedValue(null); // メールアドレス重複チェック用
      mockPrismaService.user.update.mockResolvedValue(updatedUser);

      const updateUserDto: UpdateUserDto = {
        email: 'updated@example.com',
        productName: 'updated_product',
      };

      // 実行
      const result = await service.update(1, updateUserDto);

      // 検証
      //ユーザーが正しく更新されたことを確認
      expect(result).toEqual(updatedUser);
      //正しいIDで更新されていることを確認
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          email: 'updated@example.com',
          productName: 'updated_product',
        },
      });
    });

    it('異常系: 存在しないIDを指定した場合、NotFoundExceptionを投げる', async () => {
      // モックの設定
      mockPrismaService.user.findUnique.mockResolvedValue(null); // findOneでユーザーが見つからない

      const updateUserDto: UpdateUserDto = {
        email: 'updated@example.com',
      };

      // 実行と検証
      await expect(service.update(999, updateUserDto)).rejects.toThrow(
        NotFoundException,
      );
      //updateが呼ばれないことを確認
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
    });

    it('異常系: メールアドレスが重複している場合、ConflictExceptionを投げる', async () => {
      // モックの設定
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser); // findOne用
      mockPrismaService.user.findFirst.mockResolvedValue({
        ...mockUser,
        id: 2, // 別のユーザー
      }); // メールアドレス重複

      const updateUserDto: UpdateUserDto = {
        email: 'duplicate@example.com',
      };

      // 実行と検証
      await expect(service.update(1, updateUserDto)).rejects.toThrow(
        ConflictException,
      );
      //updateが呼ばれないことを確認
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
    });
  });




  //removeメソッドのテスト
  describe('removeでユーザー削除のテストです', () => {
    it('正常系: 存在するユーザーIDを指定してユーザーが削除されることを確認', async () => {
      // モックの設定
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser); // findOne用
      mockPrismaService.user.delete.mockResolvedValue(mockUser);

      // 実行
      await service.remove(1);

      // 検証
      //findOneが正しいIDで呼ばれたことを確認
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      //deleteが正しいIDで呼ばれたことを確認
      expect(mockPrismaService.user.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    //存在しないIDを指定した場合、適切な例外を投げることの確認
    it('異常系: 存在しないユーザーIDを指定した場合、NotFoundExceptionを投げる', async () => {
      // モックの設定
      mockPrismaService.user.findUnique.mockResolvedValue(null); // findOneでユーザーが見つからない

      // 実行と検証,IDテストが安定するように モック側で id=999 のときは null を返す など、存在しない状態
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      //deleteが呼ばれないことを確認
      expect(mockPrismaService.user.delete).not.toHaveBeenCalled();
    });
  });
});
