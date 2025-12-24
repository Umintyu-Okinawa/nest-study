import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { User } from '@prisma/client';

/**
 * RolesGuard
 * ユーザーのロールに基づいてアクセスを制御するガード
 * JWT認証ガードの後に使用する必要がある（req.userが存在する必要がある）
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // @Roles()デコレータで指定された必要なロールを取得
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // ロールが指定されていない場合は、すべての認証済みユーザーにアクセスを許可
    if (!requiredRoles) {
      return true;
    }

    // リクエストからユーザー情報を取得
    const request = context.switchToHttp().getRequest();
    const user: User = request.user;

    // ユーザーが存在しない場合（JWT認証が失敗している場合）
    if (!user) {
      throw new ForbiddenException('認証が必要です');
    }

    // ユーザーのロールが必要なロールに含まれているか確認
    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException(
        `この操作を実行するには、${requiredRoles.join('または')}ロールが必要です`,
      );
    }

    return true;
  }
}

