import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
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

  describe('create', () => {
    it('正常系: 有効なユーザーを作成できる', async () => {
      // モックの設定
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
      mockPrismaService.user.findFirst.mockResolvedValue(null); // メールアドレス重複なし
      mockPrismaService.user.findUnique.mockResolvedValue(null); // 製品名重複なし
      mockPrismaService.user.create.mockResolvedValue(mockUser);

      // 実行
      const result = await service.create(mockCreateUserDto);

      // 検証
      expect(result).toEqual(mockUser);
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          productName: 'test_product',
          password: 'hashed_password',
          role: 'USER',
        },
      });
    });
