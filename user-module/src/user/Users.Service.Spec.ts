import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, ValidationPipe, NotFoundException } from '@nestjs/common';
import { UsersService } from './UsersService';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/CreateUser.dto';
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
    },
  };
//テスト前の準備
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
//モジュールからUsersServiceとPrismaServiceを取得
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
      //バリデーションエラーが発生することの確認します
      await expect(service.create(mockCreateUserDto)).rejects.toThrow(ValidationPipe);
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
  });

  //findOneメソッドのテスト
  describe('findOne', () => {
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
});
