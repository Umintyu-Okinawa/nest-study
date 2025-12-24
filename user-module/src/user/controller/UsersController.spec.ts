import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './UsersController';
import { UsersService } from '../UsersService';
import { CreateUserDto } from '../dto/CreateUser.dto';
import { UpdateUserDto } from '../dto/UpdateUser.dto';
import { User, Role } from '@prisma/client';
import { ConflictException, NotFoundException } from '@nestjs/common';


//UsersControllerのテスト
describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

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


  // UsersServiceのモック
  const mockUsersService = {
    create: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  //モックの設定
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();
    //モックの設定
    controller = module.get<UsersController>(UsersController);
    //モックの設定
    service = module.get<UsersService>(UsersService);

    // 各テスト前にモックをリセット
    jest.clearAllMocks();
  });









  //POST /users エンドポイントのテスト(課題4/10)
  describe('POST /users', () => {
    it('正常系: 有効なデータでユーザーを作成できる', async () => {
      // モックの設定
      mockUsersService.create.mockResolvedValue(mockUser);

      // 実行
      const result = await controller.create(mockCreateUserDto);

      // 検証
      expect(result).toEqual(mockUser);
      //有効なデータが正しく渡されているかの確認(課題4/10)
      expect(service.create).toHaveBeenCalledWith(mockCreateUserDto);
    });

    //バリデーションエラーのテスト(課題4/10)
    it('異常系: バリデーションエラーが発生する', async () => {
      
    });
  });







  //GET /users/:id エンドポイントのテスト(課題4/11)
  describe('GET /users/:id', () => {
    it('正常系: 存在するユーザーIDを指定してユーザーが取得できる', async () => {
      // モックの設定
      mockUsersService.findOne.mockResolvedValue(mockUser);

      // 実行
      const result = await controller.findOne(1);

      // 検証
      //ユーザーが正しく取得できたことを確認(課題4/11)
      expect(result).toEqual(mockUser);
      //正しいIDで検索されていることを確認(課題4/11)
      expect(service.findOne).toHaveBeenCalledWith(1);
    });

    //存在しないIDを指定した場合、適切な例外を投げることの確認(課題4/11)
    it('異常系: 存在しないIDを指定した場合、NotFoundExceptionを投げる', async () => {
      // モックの設定
      mockUsersService.findOne.mockRejectedValue(
        new NotFoundException('ID「999」のユーザーが存在しない場合'),
      );

      // 実行と検証
      await expect(controller.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });














  //PUT /users/:id エンドポイントのテスト(課題4/12)
  describe('PUT /users/:id', () => {
    it('正常系: 存在するIDと有効なデータでユーザーが更新される', async () => {
      // モックの設定
      const updatedUser: User = {
        ...mockUser,
        email: 'updated@example.com',
      };
      mockUsersService.update.mockResolvedValue(updatedUser);

      const updateUserDto: UpdateUserDto = {
        email: 'updated@example.com',
      };

      // 実行
      const result = await controller.update(1, updateUserDto);

      // 検証
      expect(result).toEqual(updatedUser);
      expect(service.update).toHaveBeenCalledWith(1, updateUserDto);
    });

    //存在しないIDを指定した場合、適切な例外を投げることの確認(課題4/12)
    it('異常系: 存在しないIDを指定した場合、NotFoundExceptionを投げる', async () => {
      // モックの設定
      mockUsersService.update.mockRejectedValue(
        new NotFoundException('ID「999」のユーザーが存在しない場合'),
      );

      // 更新データ
      const updateUserDto: UpdateUserDto = {
        email: 'updated@example.com',
      };

      // 実行と検証
      await expect(controller.update(999, updateUserDto)).rejects.toThrow(
        NotFoundException,
      );
    });


    //バリデーションエラーのテスト(課題4/12)
    it('異常系: バリデーションエラーが発生する', async () => {
      
    });
  });













  //DELETE /users/:id エンドポイントのテスト(課題4/13)
  describe('DELETE /users/:id', () => {
    it('正常系: 存在するユーザーIDを指定してユーザーが削除される', async () => {
      // モックの設定
      mockUsersService.remove.mockResolvedValue(undefined);

      // 実行
      await controller.remove(1);

      // 検証
      expect(service.remove).toHaveBeenCalledWith(1);
    });



    //存在しないIDを指定した場合、適切な例外を投げることの確認(課題4/13)
    it('異常系: 存在しないIDを指定した場合、NotFoundExceptionを投げる', async () => {
      // モックの設定
      mockUsersService.remove.mockRejectedValue(
        new NotFoundException('ID「999」のユーザーが存在しない場合'),
      );

      // 実行と検証
      await expect(controller.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
