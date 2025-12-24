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
