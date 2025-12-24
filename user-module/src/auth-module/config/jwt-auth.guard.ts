// src/auth/jwt-auth.guard.ts
import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    // 親クラスのcanActivateを呼び出し
    return super.canActivate(context) as Promise<boolean>;
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    // エラーが発生した場合
    if (err || !user) {
      console.error('JWT Auth Guard Error:', {
        err: err?.message,
        info: info?.message,
        user: user,
      });
      throw err || new UnauthorizedException('認証が必要です。有効なJWTトークンを提供してください。');
    }
    return user;
  }
}
