import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { UsersService } from '../UsersService';
import { CreateUserDto } from '../dto/CreateUser.dto';
import { User } from '../entities/UserEntity';

/**ユーザー関連のHTTPリクエストを処理するコントローラー
 */
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * 新規ユーザーを登録
   * @param createUserDto ユーザー作成情報
   * @returns 作成されたユーザー情報
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return await this.usersService.create(createUserDto);
  }

  /**
   * IDでユーザーを取得
   * @param id ユーザーID
   * @returns ユーザー情報
   */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<User> {
    return await this.usersService.findOne(id);
  }
}

