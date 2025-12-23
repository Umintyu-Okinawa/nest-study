import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthModuleService } from '../auth-module.service';
import { User } from '@prisma/client';

type JwtPayload = { sub: number; email: string };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthModuleService) {
    super({
      //JWTをどこから探してくるかの設定
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Bearerから取る
      secretOrKey: process.env.JWT_SECRET!,                     // キーは何か
      ignoreExpiration: false,                                  // 有効期限切れか
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    // 検証成功後に呼ばれる。返したものが req.user に入る
    const user = await this.authService.validateUser(payload);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
