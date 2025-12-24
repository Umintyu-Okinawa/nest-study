import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthModuleService } from '../auth-module.service';
import { User } from '@prisma/client';
import { getJwtConfig } from './jwt.config';

type JwtPayload = { sub: number; email: string };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthModuleService) {
    super({
      //JWTをどこから探してくるかの設定
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Bearerから取る
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key-change-this-in-production', // JWT Moduleと同じ設定を使用
      ignoreExpiration: false,                                  // 有効期限切れか
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    try {
      // 検証成功後に呼ばれる。返したものが req.user に入る
      const user = await this.authService.validateUser(payload);
      if (!user) {
        throw new UnauthorizedException('ユーザーが見つかりません');
      }
      return user;
    } catch (error) {
      console.error('JWT validation error:', error);
      throw new UnauthorizedException('認証に失敗しました');
    }
  }
}
